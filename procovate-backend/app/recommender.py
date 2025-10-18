"""
Project Recommender System
Handles keyword extraction, search, ranking, and LLM enhancement
"""

import pandas as pd
import numpy as np
import pickle
import os
import re
import threading
from typing import List, Dict, Any, Tuple, Optional
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer

from .llm_client import LLMClient

class ProjectRecommender:
    def __init__(self):
        self.df = None
        self.embeddings = None
        self.model = None
        self.llm_client = LLMClient()
        self.embeddings_path = os.path.abspath("./models/embeddings.pkl")
        self.csv_path = os.path.abspath("./data/project_matchmaker_2000_projects.csv")
        self._lock = threading.Lock()  # For thread-safe CSV updates
        
        # Known domains and technologies for keyword extraction
        self.known_domains = {
            'blockchain', 'ai', 'ml', 'machine learning', 'web development', 
            'mobile', 'game development', 'bioinformatics', 'cloud computing',
            'iot', 'cybersecurity', 'data science', 'devops', 'frontend', 'backend'
        }
        
        self.known_languages = {
            'python', 'javascript', 'java', 'c++', 'c#', 'go', 'rust', 'kotlin',
            'swift', 'php', 'ruby', 'typescript', 'html', 'css', 'sql', 'r'
        }
        
        self.known_technologies = {
            'opencv', 'tensorflow', 'pytorch', 'react', 'angular', 'vue', 'django',
            'flask', 'spring', 'node', 'express', 'mongodb', 'mysql', 'postgresql',
            'redis', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'firebase',
            'unity', 'unreal', 'blender', 'photoshop', 'figma', 'sketch'
        }
        
        self.special_terms = {
            'hackathon', 'pilot', 'award', 'research', 'internship', 'winner',
            'finalist', 'competition', 'startup', 'open source', 'production'
        }

    async def initialize(self):
        """Initialize the recommender system"""
        # Try multiple possible locations for the CSV file
        possible_paths = [
            self.csv_path,  # ./data/project_matchmaker_2000_projects.csv
            "project_matchmaker_2000_projects.csv",  # Root directory
            "../project_matchmaker_2000_projects.csv",  # Parent directory
            os.path.join(os.path.dirname(os.path.dirname(__file__)), "project_matchmaker_2000_projects.csv")  # Workspace root
        ]
        
        csv_loaded = False
        for path in possible_paths:
            if os.path.exists(path):
                print(f"Loading CSV from: {path}")
                self.df = pd.read_csv(path)
                csv_loaded = True
                break
        
        if not csv_loaded:
            raise FileNotFoundError(f"CSV file not found in any of these locations: {possible_paths}")
        
        # Initialize sentence transformer model
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        
        # Load or create embeddings
        await self.load_or_create_embeddings()

    async def load_or_create_embeddings(self):
        """Load existing embeddings or create new ones"""
        if os.path.exists(self.embeddings_path):
            try:
                with open(self.embeddings_path, 'rb') as f:
                    self.embeddings = pickle.load(f)
                print(f"Loaded embeddings for {len(self.embeddings)} projects")
                return
            except Exception as e:
                print(f"Error loading embeddings: {e}")
        
        # Create embeddings
        await self.create_embeddings()

    async def create_embeddings(self):
        """Create and cache embeddings for all projects"""
        print("Creating embeddings...")
        
        # Combine relevant text fields for embedding
        texts = []
        for _, row in self.df.iterrows():
            combined_text = f"{row['description']} {row['tags']} {row['technologies']} {row['achievements']} {row['unique_points']}"
            texts.append(combined_text)
        
        # Generate embeddings
        self.embeddings = self.model.encode(texts)
        
        # Cache embeddings
        os.makedirs("./models", exist_ok=True)
        with open(self.embeddings_path, 'wb') as f:
            pickle.dump(self.embeddings, f)
        
        print(f"Created and cached embeddings for {len(self.embeddings)} projects")

    def extract_keywords(self, query: str) -> Dict[str, List[str]]:
        """Extract keywords from natural language query"""
        query_lower = query.lower()
        
        extracted = {
            'domains': [],
            'languages': [],
            'technologies': [],
            'special_terms': [],
            'other_keywords': []
        }
        
        # Extract known domains
        for domain in self.known_domains:
            if domain in query_lower:
                extracted['domains'].append(domain)
        
        # Extract programming languages
        for lang in self.known_languages:
            if lang in query_lower:
                extracted['languages'].append(lang)
        
        # Extract technologies
        for tech in self.known_technologies:
            if tech in query_lower:
                extracted['technologies'].append(tech)
        
        # Extract special terms
        for term in self.special_terms:
            if term in query_lower:
                extracted['special_terms'].append(term)
        
        # Extract other potential keywords (simple tokenization)
        words = re.findall(r'\b\w+\b', query_lower)
        for word in words:
            if (len(word) > 2 and 
                word not in extracted['domains'] and 
                word not in extracted['languages'] and 
                word not in extracted['technologies'] and
                word not in extracted['special_terms'] and
                word not in ['the', 'and', 'for', 'with', 'using', 'project', 'on']):
                extracted['other_keywords'].append(word)
        
        return extracted

    def calculate_tag_match_score(self, keywords: Dict[str, List[str]], project_row: pd.Series) -> float:
        """Calculate tag/technology match score with weighted importance"""
        project_tags = str(project_row['tags']).lower()
        project_tech = str(project_row['technologies']).lower()
        project_lang = str(project_row['languages']).lower()
        project_domain = str(project_row['domain']).lower()
        project_desc = str(project_row['description']).lower()
        
        combined_project_text = f"{project_tags} {project_tech} {project_lang} {project_domain} {project_desc}"
        
        weighted_score = 0
        total_weight = 0
        
        # Weight different types of keywords
        keyword_weights = {
            'languages': 3.0,      # High weight for programming languages
            'technologies': 3.0,   # High weight for specific technologies like opencv
            'domains': 2.0,        # Medium weight for domains
            'special_terms': 1.5,  # Medium weight for special terms
            'other_keywords': 1.0  # Lower weight for other keywords
        }
        
        # Check all extracted keywords with weights
        for category, kw_list in keywords.items():
            weight = keyword_weights.get(category, 1.0)
            for keyword in kw_list:
                total_weight += weight
                if keyword in combined_project_text:
                    # Bonus for exact matches in specific fields
                    if keyword in project_tech or keyword in project_lang:
                        weighted_score += weight * 1.5  # 50% bonus for tech/lang matches
                    else:
                        weighted_score += weight
        
        return weighted_score / max(total_weight, 1)

    def calculate_quality_score(self, project_row: pd.Series, keywords: Dict[str, List[str]]) -> float:
        """Calculate quality score based on likes, rating, and achievements"""
        # Normalize likes (assuming max likes around 10000)
        likes_score = min(project_row['likes'] / 10000, 1.0)
        
        # Normalize rating (assuming 1-5 scale)
        rating_score = (project_row['rating'] - 1) / 4
        
        # Achievement boost
        achievement_boost = 0.0
        achievements = str(project_row['achievements']).lower()
        
        # Special boost for hackathon-related achievements when hackathon is in query
        if 'hackathon' in keywords.get('special_terms', []):
            if any(term in achievements for term in ['hackathon', 'winner', 'finalist', 'award']):
                achievement_boost = 0.2
        
        # General achievement boost
        if any(term in achievements for term in ['winner', 'finalist', 'award', 'featured', 'published']):
            achievement_boost = max(achievement_boost, 0.1)
        
        return (0.4 * likes_score + 0.4 * rating_score + 0.2) + achievement_boost

    async def search(self, query: str, top_k: int = 10, offset: int = 0) -> Dict[str, Any]:
        """Main search function with ranking and optional LLM enhancement"""
        # Extract keywords
        keywords = self.extract_keywords(query)
        
        # Generate query embedding
        query_embedding = self.model.encode([query])
        
        # Calculate semantic similarities
        similarities = cosine_similarity(query_embedding, self.embeddings)[0]
        
        # Calculate scores for all projects
        scores = []
        for idx, (_, row) in enumerate(self.df.iterrows()):
            semantic_sim = similarities[idx]
            tag_match_score = self.calculate_tag_match_score(keywords, row)
            quality_score = self.calculate_quality_score(row, keywords)
            
            # Final score formula: Increase weight of tag matching for better keyword relevance
            final_score = 0.40 * semantic_sim + 0.45 * tag_match_score + 0.15 * quality_score
            
            scores.append({
                'index': idx,
                'project_id': row['project_id'],
                'final_score': final_score,
                'semantic_sim': semantic_sim,
                'tag_match_score': tag_match_score,
                'quality_score': quality_score
            })
        
        # Sort by final score and get paginated results
        scores.sort(key=lambda x: x['final_score'], reverse=True)
        
        # Apply pagination
        start_idx = offset
        end_idx = offset + top_k
        top_scores = scores[start_idx:end_idx]
        
        # Check if there are more results available
        has_more = end_idx < len(scores)
        
        # Prepare project results
        projects = []
        for score_info in top_scores:
            idx = score_info['index']
            row = self.df.iloc[idx]
            
            project = {
                'project_id': int(row['project_id']),
                'project_name': str(row['project_name']),
                'description': str(row['description']),
                'domain': str(row['domain']),
                'tags': str(row['tags']),
                'technologies': str(row['technologies']),
                'languages': str(row['languages']),
                'achievements': str(row['achievements']),
                'unique_points': str(row['unique_points']),
                'likes': int(row['likes']),
                'rating': float(row['rating']),
                'contributors': int(row['contributors']),
                'created_year': int(row['created_year']),
                'organization': str(row['organization']),
                'project_owner': str(row['project_owner']),
                'feedback_score': float(row['feedback_score']),
                'match_score': float(score_info['final_score']),
                'downvotes': int(row.get('downvotes', 0)),
                'score_breakdown': {
                    'semantic_similarity': float(score_info['semantic_sim']),
                    'tag_match': float(score_info['tag_match_score']),
                    'quality': float(score_info['quality_score'])
                }
            }
            projects.append(project)
        
        # Prepare response
        result = {
            'projects': projects,
            'query_info': {
                'original_query': query,
                'extracted_keywords': keywords,
                'total_results': len(self.df),
                'returned_count': len(projects),
                'offset': offset,
                'has_more': has_more
            }
        }
        
        # Enhanced LLM content generation for each project
        for project in projects:
            # Generate difficulty level and detailed content
            enhanced_content = await self.llm_client.generate_project_content(project)
            if enhanced_content:
                project.update(enhanced_content)
        
        # Add enhanced keyword information to the response
        result['query_info']['search_strategy'] = {
            'semantic_weight': 0.40,
            'keyword_weight': 0.45,
            'quality_weight': 0.15,
            'achievement_boost': 'hackathon winners get +20% boost'
        }
        
        return result

    def get_project_by_id(self, project_id: int) -> Optional[Dict[str, Any]]:
        """Get project details by ID"""
        project_row = self.df[self.df['project_id'] == project_id]
        if project_row.empty:
            return None
        
        row = project_row.iloc[0]
        return {
            'project_id': int(row['project_id']),
            'project_name': str(row['project_name']),
            'description': str(row['description']),
            'domain': str(row['domain']),
            'tags': str(row['tags']),
            'technologies': str(row['technologies']),
            'languages': str(row['languages']),
            'achievements': str(row['achievements']),
            'unique_points': str(row['unique_points']),
            'likes': int(row['likes']),
            'rating': float(row['rating']),
            'contributors': int(row['contributors']),
            'created_year': int(row['created_year']),
            'organization': str(row['organization']),
            'project_owner': str(row['project_owner']),
            'feedback_score': float(row['feedback_score']),
            'downvotes': int(row.get('downvotes', 0))
        }

    def submit_feedback(self, project_id: int, feedback_type: str) -> Dict[str, int]:
        """
        Submit feedback and update CSV file
        """
        with self._lock:
            # Find the project in the dataframe
            project_idx = self.df[self.df['project_id'] == project_id].index
            
            if len(project_idx) == 0:
                raise ValueError(f"Project {project_id} not found")
            
            idx = project_idx[0]
            
            # Update likes count in dataframe
            if feedback_type == "upvote":
                self.df.at[idx, 'likes'] = self.df.at[idx, 'likes'] + 1
            elif feedback_type == "downvote":
                # Add a downvotes column if it doesn't exist
                if 'downvotes' not in self.df.columns:
                    self.df['downvotes'] = 0
                self.df.at[idx, 'downvotes'] = self.df.at[idx, 'downvotes'] + 1
            
            # Save updated dataframe to CSV
            self.df.to_csv(self.csv_path, index=False)
            
            # Return current counts
            likes = int(self.df.at[idx, 'likes'])
            downvotes = int(self.df.at[idx, 'downvotes']) if 'downvotes' in self.df.columns else 0
            
            return {
                "upvotes": likes,
                "downvotes": downvotes,
                "total": likes + downvotes
            }

    async def retrain_embeddings(self):
        """Retrain embeddings from CSV"""
        await self.create_embeddings()