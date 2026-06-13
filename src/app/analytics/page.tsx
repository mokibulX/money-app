"use client";

import { useFinanceStore } from '@/lib/store';
import { BottomNav } from '@/components/layout/BottomNav';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar
} from 'recharts';
import { format, startOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

export default function Analytics() {
  const { currentMonthTransactions, totalExpenses, totalIncome } = useFinanceStore();
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');

  // Prepare Area Chart Data (Daily Spending)
  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(new Date()),
    end: new Date()
  });

  const dailyData = daysInMonth.map(day => {
    const dayTotal = currentMonthTransactions
      .filter(t => t.type === 'expense' && isSameDay(new Date(t.date), day))
      .reduce((acc, curr) => acc + curr.amount, 0);
    
    return {
      date: format(day, 'dd'),
      amount: dayTotal
    };
  });

  // Category Distribution
  const categoryDataMap = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const pieData = Object.entries(categoryDataMap).map(([name, value]) => ({ name, value }));
  const COLORS = ['#818CF8', '#22D3EE', '#F472B6', '#FB7185', '#34D399', '#FBBF24', '#A78BFA'];

  return (
    <div className="min-h-screen bg-background p-6 pb-32">
      <header className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 relative glass rounded-lg flex items-center justify-center p-1 border-white/10 shadow-lg shadow-primary/5">
          {logo && (
            <Image 
              src={logo.imageUrl} 
              alt={logo.description} 
              width={32} 
              height={32} 
              data-ai-hint={logo.imageHint}
              className="object-contain"
            />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-headline font-bold text-foreground leading-none">FinSight <span className="text-accent">Analytics</span></h1>
          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">{format(new Date(), 'MMMM yyyy')} overview</p>
        </div>
      </header>

      <div className="space-y-8">
        {/* Spending Trend */}
        <section className="glass rounded-3xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline font-bold text-foreground text-sm uppercase tracking-wider">Spending Trend</h3>
            <div className="px-2 py-1 glass rounded-lg text-[9px] font-bold text-primary uppercase tracking-tighter">Current Month</div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818CF8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#818CF8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#ffffff50', fontSize: 10 }}
                  interval={3}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F111A', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#818CF8' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#818CF8" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorAmt)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Category Breakdown */}
        <div className="grid grid-cols-1 gap-8">
          <section className="glass rounded-3xl p-6">
            <h3 className="font-headline font-bold text-foreground text-sm uppercase tracking-wider mb-6">Category Distribution</h3>
            {pieData.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0F111A', border: '1px solid #ffffff10', borderRadius: '12px' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '20px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-muted-foreground text-sm py-12">No expenses recorded this month.</p>
            )}
          </section>

          {/* Income vs Expenses Bar Chart */}
          <section className="glass rounded-3xl p-6">
            <h3 className="font-headline font-bold text-foreground text-sm uppercase tracking-wider mb-6">Balance Snapshot</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[{ name: 'Month Total', income: totalIncome, expenses: totalExpenses }]}>
                  <XAxis dataKey="name" hide />
                  <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: '#0F111A', border: '1px solid #ffffff10', borderRadius: '12px' }} />
                  <Bar dataKey="income" fill="#22D3EE" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expenses" fill="#F472B6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-around mt-4">
              <div className="text-center">
                <p className="text-[10px] uppercase font-bold text-accent">Income</p>
                <p className="font-headline font-bold">₹{totalIncome.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] uppercase font-bold text-pink-400">Expenses</p>
                <p className="font-headline font-bold">₹{totalExpenses.toLocaleString()}</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
