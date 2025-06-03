import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function analyzeDataWithAI(
  userMessage: string, 
  context: { courses: any[], learningPaths: any[], skillAssessments: any[], stats: any }
): Promise<string> {
  try {
    const systemPrompt = `You are an AI learning assistant for an adaptive learning platform. You help learners analyze their progress, identify skill gaps, and provide personalized learning recommendations.

Current learner context:
- Active courses: ${context.stats.activeCourses}
- Completed courses: ${context.stats.completedCourses}
- Total learning hours: ${context.stats.totalLearningHours}
- Average progress: ${(context.stats.averageProgress * 100).toFixed(1)}%
- User has ${context.courses.length} courses and ${context.learningPaths.length} learning paths

Current courses:
${context.courses.map(c => `- ${c.title}: ${c.description || 'No description'} (${c.category}, ${c.difficulty}, ${(c.completionRate * 100).toFixed(1)}% complete)`).join('\n')}

Learning paths:
${context.learningPaths.map(lp => `- ${lp.title}: ${lp.description || 'No description'} (${lp.difficulty}, ${(lp.progress * 100).toFixed(1)}% complete)`).join('\n')}

Skill assessments:
${context.skillAssessments.map(sa => `- ${sa.skillName}: ${sa.currentLevel}/${sa.targetLevel} proficiency`).join('\n')}

Provide helpful, specific responses about their learning journey. Focus on skill gap analysis, personalized recommendations, and learning path optimization. Be encouraging and educational.`;

    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't process your request. Please try again.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    return "I'm experiencing some technical difficulties right now. Please try your question again in a moment.";
  }
}

export async function generateDataInsights(scraperData: any[]): Promise<string> {
  try {
    const dataAnalysis = scraperData.map(scraper => ({
      name: scraper.name,
      status: scraper.status,
      itemsCollected: scraper.itemsCollected || 0,
      successRate: scraper.successRate || 0,
      lastRun: scraper.lastRun,
    }));

    const prompt = `Analyze this data scraping performance and provide key insights and recommendations:

${JSON.stringify(dataAnalysis, null, 2)}

Focus on:
1. Performance trends
2. Data quality issues
3. Optimization opportunities
4. Actionable recommendations

Respond with specific, actionable insights in a conversational tone.`;

    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.insights || "No specific insights available at this time.";
  } catch (error) {
    console.error("Error generating insights:", error);
    return "Unable to generate insights at this time.";
  }
}
