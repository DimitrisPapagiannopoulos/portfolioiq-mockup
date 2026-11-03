import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

type PortfolioDonutProps = {
  allocation: Array<{
    key: string
    name: string
    percentage: number
    color: string
  }>
}

function PortfolioDonut({ allocation }: PortfolioDonutProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={allocation}
          dataKey="percentage"
          nameKey="name"
          innerRadius="66%"
          outerRadius="92%"
          paddingAngle={2}
          stroke="none"
        >
          {allocation.map((item) => (
            <Cell key={item.key} fill={item.color} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => [`${Number(value)}%`, 'Κατανομή']}
          contentStyle={{
            border: '1px solid rgb(169 186 208 / 18%)',
            borderRadius: 10,
            backgroundColor: '#10233F',
            boxShadow: '0 12px 30px rgb(0 0 0 / 30%)',
            fontFamily: 'Manrope, sans-serif',
          }}
          labelStyle={{ color: '#F5F8FF' }}
          itemStyle={{ color: '#A9BAD0' }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

export default PortfolioDonut
