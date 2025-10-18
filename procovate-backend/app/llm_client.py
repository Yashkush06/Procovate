"""
LLM Client for enhancing search results
Supports OpenAI API with secure environment variable configuration
"""

import os
import json
import asyncio
from typing import List, Dict, Any, Optional
import aiohttp

class LLMClient:
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY") or os.getenv("LLM_API_KEY")
        # Check if it's an OpenRouter key
        if self.api_key and self.api_key.startswith("sk-or-"):
            self.base_url = "https://openrouter.ai/api/v1"
            self.model = "openai/gpt-3.5-turbo"
        else:
            self.base_url = "https://api.openai.com/v1"
            self.model = "gpt-3.5-turbo"
        self.timeout = 10  # seconds
        
    async def generate_project_content(self, project: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Generate enhanced content and difficulty level for a project
        """
        if not self.api_key:
            # Fallback to rule-based difficulty assessment
            return self._generate_fallback_content(project)
        
        try:
            # Create prompt for content generation
            prompt = self._create_content_prompt(project)
            
            # Call LLM API
            response = await self._call_llm_api(prompt)
            
            if response:
                return self._parse_content_response(response, project)
            else:
                return self._generate_fallback_content(project)
                
        except Exception as e:
            print(f"Content generation error: {e}")
            return self._generate_fallback_content(project)

    def _generate_fallback_content(self, project: Dict[str, Any]) -> Dict[str, Any]:
        """Generate fallback content when LLM is not available"""
        # Rule-based difficulty assessment
        difficulty_level = self._assess_difficulty_level(project)
        
        return {
            'difficulty_level': difficulty_level,
            'enhanced_problem_statement': f"This project addresses challenges in {project.get('domain', 'technology')} by implementing {project.get('technologies', 'modern solutions')}.",
            'enhanced_solution': f"The solution leverages {project.get('technologies', 'cutting-edge technologies')} to create an innovative approach to {project.get('domain', 'the problem domain')}.",
            'enhanced_future_scope': f"Future enhancements could include integration with emerging technologies and scaling to serve a broader user base in the {project.get('domain', 'technology')} sector.",
            'learning_outcomes': [
                f"Understanding {project.get('domain', 'domain-specific')} concepts",
                f"Hands-on experience with {project.get('technologies', 'modern technologies')}",
                "Project development and deployment skills",
                "Problem-solving and critical thinking"
            ],
            'prerequisites': self._generate_prerequisites(project),
            'estimated_duration': self._estimate_duration(difficulty_level)
        }

    def _assess_difficulty_level(self, project: Dict[str, Any]) -> str:
        """Rule-based difficulty assessment"""
        technologies = str(project.get('technologies', '')).lower()
        languages = str(project.get('languages', '')).lower()
        description = str(project.get('description', '')).lower()
        
        # Advanced technologies indicate higher difficulty
        advanced_tech = ['tensorflow', 'pytorch', 'kubernetes', 'blockchain', 'machine learning', 'deep learning', 'ai', 'neural networks']
        intermediate_tech = ['react', 'node.js', 'django', 'flask', 'mongodb', 'postgresql', 'docker']
        beginner_tech = ['html', 'css', 'javascript', 'python', 'basic']
        
        combined_text = f"{technologies} {languages} {description}"
        
        advanced_count = sum(1 for tech in advanced_tech if tech in combined_text)
        intermediate_count = sum(1 for tech in intermediate_tech if tech in combined_text)
        beginner_count = sum(1 for tech in beginner_tech if tech in combined_text)
        
        if advanced_count >= 2:
            return 'veteran'
        elif intermediate_count >= 2 or advanced_count >= 1:
            return 'intermediate'
        else:
            return 'beginner'

    def _generate_prerequisites(self, project: Dict[str, Any]) -> List[str]:
        """Generate prerequisites based on project technologies"""
        languages = str(project.get('languages', '')).lower()
        technologies = str(project.get('technologies', '')).lower()
        
        prerequisites = []
        
        if 'python' in languages:
            prerequisites.append("Basic Python programming")
        if 'javascript' in languages:
            prerequisites.append("JavaScript fundamentals")
        if 'react' in technologies:
            prerequisites.append("React.js basics")
        if 'django' in technologies or 'flask' in technologies:
            prerequisites.append("Web development concepts")
        if 'machine learning' in technologies or 'tensorflow' in technologies:
            prerequisites.append("Mathematics and statistics background")
        
        if not prerequisites:
            prerequisites = ["Basic programming knowledge", "Problem-solving skills"]
            
        return prerequisites

    def _estimate_duration(self, difficulty_level: str) -> str:
        """Estimate project duration based on difficulty"""
        duration_map = {
            'beginner': '2-4 weeks',
            'intermediate': '1-3 months', 
            'veteran': '3-6 months'
        }
        return duration_map.get(difficulty_level, '2-4 weeks')

    def _create_content_prompt(self, project: Dict[str, Any]) -> str:
        """Create prompt for LLM content generation"""
        return f"""Analyze this student project and provide enhanced content:

Project: {project.get('project_name', 'Unknown')}
Description: {project.get('description', 'No description')}
Technologies: {project.get('technologies', 'Not specified')}
Languages: {project.get('languages', 'Not specified')}
Domain: {project.get('domain', 'General')}

Please provide a JSON response with:
1. difficulty_level: "beginner", "intermediate", or "veteran"
2. enhanced_problem_statement: Detailed problem description (2-3 sentences)
3. enhanced_solution: Comprehensive solution explanation (2-3 sentences)
4. enhanced_future_scope: Future enhancement possibilities (2-3 sentences)
5. learning_outcomes: Array of 4-5 key learning outcomes
6. prerequisites: Array of 3-4 prerequisite skills
7. estimated_duration: Time estimate like "2-4 weeks"

Focus on educational value and technical accuracy. Make it inspiring for students."""

    def _parse_content_response(self, response: str, project: Dict[str, Any]) -> Dict[str, Any]:
        """Parse LLM content response"""
        try:
            # Try to extract JSON from response
            response = response.strip()
            if response.startswith("```json"):
                response = response[7:]
            if response.endswith("```"):
                response = response[:-3]
            
            parsed = json.loads(response)
            
            # Validate and return
            required_fields = ['difficulty_level', 'enhanced_problem_statement', 'enhanced_solution']
            if all(field in parsed for field in required_fields):
                return parsed
            else:
                return self._generate_fallback_content(project)
                
        except json.JSONDecodeError:
            return self._generate_fallback_content(project)

    async def enhance_results(self, query: str, top_projects: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        """
        Enhance search results using LLM
        Returns query expansion and recommendation
        """
        if not self.api_key:
            print("No LLM API key found, skipping LLM enhancement")
            return None
        
        try:
            # Prepare project summaries for LLM
            project_summaries = []
            for project in top_projects:
                summary = {
                    "project_id": project["project_id"],
                    "project_name": project["project_name"],
                    "description": project["description"][:200] + "...",  # Truncate for token efficiency
                    "tags": project["tags"],
                    "technologies": project["technologies"],
                    "achievements": project["achievements"],
                    "unique_points": project["unique_points"]
                }
                project_summaries.append(summary)
            
            # Create LLM prompt
            prompt = self._create_enhancement_prompt(query, project_summaries)
            
            # Call LLM API
            response = await self._call_llm_api(prompt)
            
            if response:
                return self._parse_llm_response(response)
            
        except Exception as e:
            print(f"LLM enhancement error: {e}")
            return None
        
        return None
    
    def _create_enhancement_prompt(self, query: str, projects: List[Dict[str, Any]]) -> str:
        """Create the prompt for LLM enhancement"""
        projects_json = json.dumps(projects, indent=2)
        
        prompt = f"""Given the user query: "{query}"

And these top 5 project matches:
{projects_json}

Please analyze and provide:
1. Query expansion with related keywords and domain terms
2. Which project matches best and why (considering any special priorities like hackathon wins)

Respond in JSON format with these exact fields:
{{
    "query_expansion": "expanded query with synonyms and related terms",
    "recommended_project_id": project_id_number,
    "reason": "1-2 sentence explanation of why this project is the best match"
}}

Focus on technical relevance and any achievement priorities mentioned in the query."""
        
        return prompt
    
    async def _call_llm_api(self, prompt: str) -> Optional[str]:
        """Make API call to OpenAI or OpenRouter"""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        # Add OpenRouter specific headers if using OpenRouter
        if self.api_key and self.api_key.startswith("sk-or-"):
            headers["HTTP-Referer"] = "https://procovate.ai"
            headers["X-Title"] = "Procovate AI Project Recommender"
        
        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": "You are a technical project recommendation assistant. Provide concise, accurate analysis in the requested JSON format."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "max_tokens": 300,
            "temperature": 0.3
        }
        
        try:
            timeout = aiohttp.ClientTimeout(total=self.timeout)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                async with session.post(
                    f"{self.base_url}/chat/completions",
                    headers=headers,
                    json=payload
                ) as response:
                    if response.status == 200:
                        data = await response.json()
                        return data["choices"][0]["message"]["content"]
                    else:
                        print(f"LLM API error: {response.status}")
                        return None
                        
        except asyncio.TimeoutError:
            print("LLM API timeout")
            return None
        except Exception as e:
            print(f"LLM API call error: {e}")
            return None
    
    def _parse_llm_response(self, response: str) -> Optional[Dict[str, Any]]:
        """Parse LLM JSON response"""
        try:
            # Try to extract JSON from response
            response = response.strip()
            if response.startswith("```json"):
                response = response[7:]
            if response.endswith("```"):
                response = response[:-3]
            
            parsed = json.loads(response)
            
            # Validate required fields
            required_fields = ["query_expansion", "recommended_project_id", "reason"]
            if all(field in parsed for field in required_fields):
                return parsed
            else:
                print("LLM response missing required fields")
                return None
                
        except json.JSONDecodeError as e:
            print(f"Failed to parse LLM response as JSON: {e}")
            return None