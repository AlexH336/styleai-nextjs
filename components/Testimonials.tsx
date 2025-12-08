"use client";

import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sarah M.",
    role: "Beta Tester • Marketing Manager",
    image: "https://images.unsplash.com/photo-1581065178047-8ee15951ede6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b21hbiUyMHBvcnRyYWl0fGVufDF8fHx8MTc2MDUxODc0OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    quote: "I used to spend 2-3 hours every Sunday planning my work outfits for the week. Now StyleAI does it in 5 minutes. It found 23 outfit combinations from the 15 pieces I uploaded—I had no idea I had that many options!",
    rating: 5,
  },
  {
    name: "Marcus J.",
    role: "Beta Tester • Startup Founder",
    image: "https://images.unsplash.com/photo-1672685667592-0392f458f46f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBtYW4lMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjA0ODQzNDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    quote: "The weather integration is genius. It automatically suggests lighter layers when it's going to be warm, or recommends my wool coat when temps drop. Saved me from being underdressed at a client meeting last week.",
    rating: 5,
  },
  {
    name: "Emily R.",
    role: "Beta Tester • Content Creator",
    image: "https://images.unsplash.com/photo-1556157382-97eda2d62296?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMHByb2Zlc3Npb25hbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc2MDQzNzYzMXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    quote: "After rating about 15 outfits, the AI figured out I hate wearing heels and prefer oversized fits. Now every suggestion is actually something I'd wear. It's like having a stylist who actually listens.",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="py-20 px-6 lg:px-8 bg-gradient-to-b from-white/20 via-transparent to-transparent dark:from-slate-900/20 dark:via-transparent dark:to-transparent transition-colors">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl tracking-tight text-gray-900 dark:text-white mb-4 transition-colors">
            Real Results from Beta Testers
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto transition-colors">
            Join 2,847+ early users who are already saving hours every week on outfit planning
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
            >
              <Card className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-gray-200/50 dark:border-slate-700/50 hover:shadow-lg transition-all duration-300 flex flex-col h-full"
            >
              {/* Rating Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-cyan-400 text-cyan-400" />
                ))}
              </div>

              {/* Quote */}
              <p className="text-gray-700 dark:text-gray-300 mb-6 flex-grow transition-colors">
                "{testimonial.quote}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={testimonial.image} alt={testimonial.name} />
                  <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-gray-900 dark:text-white transition-colors">{testimonial.name}</p>
                  <p className="text-gray-600 dark:text-gray-400 transition-colors">{testimonial.role}</p>
                </div>
              </div>
            </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

