import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function analyzeDataWithAI(
  userMessage: string, 
  context: { scrapers: any[], stats: any }
): Promise<string> {
  try {
    const systemPrompt = `You are an AI assistant for a data scraping platform called DataScrape Pro. You help data teams analyze their scraped data and provide insights.

Current user context:
- Active scrapers: ${context.stats.activeScrapers}
- Total data collected: ${context.stats.totalDataCollected} items
- Average success rate: ${(context.stats.averageSuccessRate * 100).toFixed(1)}%
- User has ${context.scrapers.length} scrapers configured

Available scrapers:
${context.scrapers.map(s => `- ${s.name}: ${s.description || 'No description'} (Status: ${s.status}, Items: ${s.itemsCollected || 0})`).join('\n')}

Provide helpful, specific responses about their data scraping activities. Be concise but informative. If they ask about trends or analysis, provide specific insights based on their actual data.`;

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
