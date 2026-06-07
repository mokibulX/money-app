'use server';
/**
 * @fileOverview An AI agent that analyzes financial data and provides personalized recommendations, warnings, or motivational messages.
 *
 * - aiSmartBudgetAdvisorInsights - A function that handles the financial analysis and advice generation process.
 * - AISmartBudgetAdvisorInput - The input type for the aiSmartBudgetAdvisorInsights function.
 * - AISmartBudgetAdvisorOutput - The return type for the aiSmartBudgetAdvisorInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AISmartBudgetAdvisorInputSchema = z.object({
  monthlyIncome: z.number().describe('The user\'s total monthly income in their local currency.'),
  monthlyGoalSaving: z.number().describe('The user\'s monthly savings goal in their local currency.'),
  currentMonthExpenses: z.number().describe('The total expenses incurred so far in the current month in their local currency.'),
  currentDayOfMonth: z.number().min(1).max(31).describe('The current day of the month (1-31).'),
  totalDaysInMonth: z.number().min(28).max(31).describe('The total number of days in the current month.'),
  currencySymbol: z.string().describe('The currency symbol to use for display, e.g., "₹", "$", "€".')
});
export type AISmartBudgetAdvisorInput = z.infer<typeof AISmartBudgetAdvisorInputSchema>;

const AISmartBudgetAdvisorOutputSchema = z.object({
  type: z.enum(['good', 'warning', 'critical']).describe('The type of financial advice message: "good" for positive, "warning" for caution, "critical" for urgent attention.'),
  message: z.string().describe('A personalized financial advice message, including calculations and context.'),
  recommendation: z.string().optional().describe('An optional specific recommendation or actionable tip to improve financial health or maintain good habits.'),
  dailyRecommendedSpending: z.number().describe('The calculated safe daily spending limit for the remaining days of the month to meet the goal.'),
  projectedMonthlyDeficit: z.number().optional().describe('The projected monthly deficit if current spending continues, if applicable.'),
  remainingBudget: z.number().describe('The remaining available budget for the current month after accounting for expenses and savings goal.'),
  currentSpendingRatePercentage: z.number().describe('The percentage of the available budget that has been spent so far this month, based on the `availableBudget` property.'),
  projectedSavings: z.number().describe('The projected savings at the end of the month based on current spending habits, before accounting for the goal.')
});
export type AISmartBudgetAdvisorOutput = z.infer<typeof AISmartBudgetAdvisorOutputSchema>;

export async function aiSmartBudgetAdvisorInsights(input: AISmartBudgetAdvisorInput): Promise<AISmartBudgetAdvisorOutput> {
  return aiSmartBudgetAdvisorInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiSmartBudgetAdvisorInsightsPrompt',
  input: {schema: AISmartBudgetAdvisorInputSchema},
  output: {schema: AISmartBudgetAdvisorOutputSchema},
  prompt: `You are a smart personal financial advisor named "Prospera AI". Your goal is to analyze the user's financial data and provide intelligent, personalized recommendations, warnings, or motivational messages.

Calculate the following:
1.  **Monthly Available Budget**: Monthly Income - Monthly Goal Saving
2.  **Original Planned Daily Spending**: Monthly Available Budget / Total Days in Month
3.  **Current Accumulated Planned Spending**: Original Planned Daily Spending * Current Day of Month
4.  **Remaining Days in Month**: Total Days in Month - Current Day of Month
5.  **Remaining Budget for the Month**: Monthly Available Budget - Current Month Expenses
6.  **New Daily Recommended Spending**: Remaining Budget for the Month / Remaining Days in Month (Handle division by zero if Remaining Days in Month is 0, just use Remaining Budget as the recommendation if it's the last day)
7.  **Current Average Daily Spending**: Current Month Expenses / Current Day of Month
8.  **Projected Monthly Spending**: Current Average Daily Spending * Total Days in Month
9.  **Projected Savings**: Monthly Income - Projected Monthly Spending

Based on these calculations, provide a financial advice message. The message should be categorized as 'good', 'warning', or 'critical'.

**Guidelines for 'type' and 'message'**:
*   **Good**: If the user is well under budget, on track to exceed savings goals, or spending significantly less than planned. Highlight achievements and encourage continued good habits.
*   **Warning**: If the user is nearing their budget limits, slightly overspending compared to planned, or projected to just meet/slightly miss their savings goal. Advise caution and suggest minor adjustments.
*   **Critical**: If the user is significantly over budget, projected to miss their savings goal by a large margin, or has a negative remaining budget. Provide urgent warnings and clear, actionable steps to course correct.

Ensure the 'message' field is comprehensive, contextual, and includes relevant calculated figures using the provided currency symbol.
The 'recommendation' field should provide a specific actionable step, if applicable.
Fill all fields in the output JSON schema accurately.

Here is the user's financial data:
Monthly Income: {{{currencySymbol}}}{{{monthlyIncome}}}
Monthly Goal Saving: {{{currencySymbol}}}{{{monthlyGoalSaving}}}
Current Month Expenses: {{{currencySymbol}}}{{{currentMonthExpenses}}}
Current Day of Month: {{{currentDayOfMonth}}}
Total Days in Month: {{{totalDaysInMonth}}}
Currency Symbol: {{{currencySymbol}}}
`
});

const aiSmartBudgetAdvisorInsightsFlow = ai.defineFlow(
  {
    name: 'aiSmartBudgetAdvisorInsightsFlow',
    inputSchema: AISmartBudgetAdvisorInputSchema,
    outputSchema: AISmartBudgetAdvisorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
