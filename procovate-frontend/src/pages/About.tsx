import { Button } from "@/components/ui/button";
import SplineBackground from "@/components/SplineBackground";
import { Target, Sparkles, Rocket, TrendingUp, Users } from "lucide-react";

const About = () => {
  const values = [
    {
      icon: Sparkles,
      title: "Innovation First",
      description:
        "We celebrate creativity and encourage students to push boundaries and explore new possibilities.",
    },
    {
      icon: Users,
      title: "Community Driven",
      description:
        "Our platform thrives on collaboration, peer feedback, and shared learning experiences.",
    },
    {
      icon: Rocket,
      title: "Growth Mindset",
      description:
        "We believe in continuous learning and provide resources to help students develop their skills.",
    },
    {
      icon: TrendingUp,
      title: "Impact Focused",
      description:
        "We support projects that make a real difference in society and address meaningful challenges.",
    },
  ];

  return (
    <div className="min-h-screen pt-24">
      <SplineBackground />
      
      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-16 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm text-primary mb-6">
            <Target className="w-4 h-4" />
            About Procovate
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Empowering the Next Generation of{" "}
            <span className="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              Innovators
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground leading-relaxed">
            We're on a mission to connect students worldwide through innovative
            project discovery and collaboration.
          </p>
        </div>

        {/* Mission Section */}
        <section className="mb-20 max-w-4xl mx-auto">
          <div className="glass-card rounded-3xl p-12">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 rounded-xl bg-primary/20">
                <Target className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-4 text-foreground">
                  Our Mission
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Procovate was created to bridge the gap between student innovators
                  and groundbreaking projects. We believe that every student has the
                  potential to create something amazing, and our platform provides the
                  tools, community, and inspiration needed to turn ideas into reality.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">
              What We <span className="text-primary">Stand For</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {values.map((value, index) => (
              <div
                key={index}
                className="glass-card rounded-2xl p-8 hover:scale-105 transition-transform"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary/20 flex-shrink-0">
                    <value.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-3 text-foreground">
                      {value.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {value.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-4xl mx-auto">
          <div className="glass-card rounded-3xl p-12 text-center glow-primary">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Join Our Community
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Be part of a global network of innovators building the future, one
              project at a time.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button className="bg-primary hover:bg-primary-glow text-primary-foreground px-8 py-6 text-lg rounded-xl">
                Get Started
              </Button>
              <Button
                variant="outline"
                className="border-white/10 hover:border-primary/50 px-8 py-6 text-lg rounded-xl"
              >
                Contact Us
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
