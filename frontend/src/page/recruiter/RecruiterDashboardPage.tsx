import {
  Briefcase,
  Users,
  Calendar,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  MapPin,
} from 'lucide-react'
import { RecruiterSidebar } from '#/components/recruiter/RecruiterSidebar'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Badge } from '#/components/ui/badge'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts'
import { cn } from '#/lib/utils'
import type { LucideIcon } from 'lucide-react'

type StatData = {
  title: string
  value: string
  change: string
  changeType: 'increase' | 'decrease'
  icon: LucideIcon
  color: string
}

// Mock data for the dashboard
const statsData: StatData[] = [
  {
    title: 'Active Jobs',
    value: '12',
    change: '+2',
    changeType: 'increase',
    icon: Briefcase,
    color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
  },
  {
    title: 'New Applicants',
    value: '47',
    change: '+8',
    changeType: 'increase',
    icon: Users,
    color: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400',
  },
  {
    title: 'Interviews Scheduled',
    value: '15',
    change: '-3',
    changeType: 'decrease',
    icon: Calendar,
    color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400',
  },
  {
    title: 'Offers Sent',
    value: '6',
    change: '+2',
    changeType: 'increase',
    icon: DollarSign,
    color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400',
  },
]

const applicationsByStage = [
  { name: 'Applied', value: 45, color: '#3b82f6' },
  { name: 'Screening', value: 28, color: '#f59e0b' },
  { name: 'Interviewing', value: 18, color: '#8b5cf6' },
  { name: 'Offer', value: 9, color: '#10b981' },
  { name: 'Hired', value: 6, color: '#059669' },
  { name: 'Rejected', value: 12, color: '#ef4444' },
]

const jobLevelData = [
  { name: 'Entry Level', value: 22, color: '#22c55e' },
  { name: 'Mid Level', value: 38, color: '#3b82f6' },
  { name: 'Senior', value: 28, color: '#f59e0b' },
  { name: 'Lead', value: 12, color: '#8b5cf6' },
]

const monthlyHires = [
  { month: 'Jan', hires: 4 },
  { month: 'Feb', hires: 3 },
  { month: 'Mar', hires: 6 },
  { month: 'Apr', hires: 5 },
  { month: 'May', hires: 8 },
  { month: 'Jun', hires: 7 },
  { month: 'Jul', hires: 9 },
  { month: 'Aug', hires: 6 },
  { month: 'Sep', hires: 11 },
  { month: 'Oct', hires: 8 },
  { month: 'Nov', hires: 10 },
  { month: 'Dec', hires: 12 },
]

const recentJobPosts = [
  {
    id: '1',
    title: 'Senior Frontend Engineer',
    company: 'TechCorp Inc.',
    location: 'San Francisco, CA',
    type: 'Full-time',
    postedDate: '2026-11-25',
    applicants: 24,
    status: 'Active',
  },
  {
    id: '2',
    title: 'Backend Developer',
    company: 'DataSystems LLC',
    location: 'New York, NY',
    type: 'Full-time',
    postedDate: '2026-11-22',
    applicants: 18,
    status: 'Active',
  },
  {
    id: '3',
    title: 'Product Designer',
    company: 'DesignStudio',
    location: 'Remote',
    type: 'Contract',
    postedDate: '2026-11-20',
    applicants: 32,
    status: 'Active',
  },
  {
    id: '4',
    title: 'DevOps Engineer',
    company: 'CloudScale Inc.',
    location: 'Austin, TX',
    type: 'Full-time',
    postedDate: '2026-11-18',
    applicants: 15,
    status: 'Pending',
  },
  {
    id: '5',
    title: 'QA Engineer',
    company: 'QualityFirst Co.',
    location: 'Seattle, WA',
    type: 'Full-time',
    postedDate: '2026-11-15',
    applicants: 21,
    status: 'Active',
  },
]

const recentApplicants = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.j@email.com',
    jobTitle: 'Senior Frontend Engineer',
    company: 'TechCorp Inc.',
    appliedDate: '2026-11-27',
    stage: 'Interviewing',
    status: 'Active',
  },
  {
    id: '2',
    name: 'Michael Chen',
    email: 'm.chen@email.com',
    jobTitle: 'Backend Developer',
    company: 'DataSystems LLC',
    appliedDate: '2026-11-26',
    stage: 'Screening',
    status: 'Active',
  },
  {
    id: '3',
    name: 'Emily Davis',
    email: 'e.davis@email.com',
    jobTitle: 'Product Designer',
    company: 'DesignStudio',
    appliedDate: '2026-11-26',
    stage: 'Applied',
    status: 'Active',
  },
  {
    id: '4',
    name: 'James Wilson',
    email: 'j.wilson@email.com',
    jobTitle: 'DevOps Engineer',
    company: 'CloudScale Inc.',
    appliedDate: '2026-11-25',
    stage: 'Offer',
    status: 'Active',
  },
  {
    id: '5',
    name: 'Lisa Anderson',
    email: 'l.anderson@email.com',
    jobTitle: 'QA Engineer',
    company: 'QualityFirst Co.',
    appliedDate: '2026-11-24',
    stage: 'Interviewing',
    status: 'Active',
  },
  {
    id: '6',
    name: 'Robert Taylor',
    email: 'r.taylor@email.com',
    jobTitle: 'Senior Frontend Engineer',
    company: 'TechCorp Inc.',
    appliedDate: '2026-11-23',
    stage: 'Screening',
    status: 'Active',
  },
  {
    id: '7',
    name: 'Jennifer Martinez',
    email: 'j.martinez@email.com',
    jobTitle: 'Backend Developer',
    company: 'DataSystems LLC',
    appliedDate: '2026-11-22',
    stage: 'Applied',
    status: 'Active',
  },
  {
    id: '8',
    name: 'David Garcia',
    email: 'd.garcia@email.com',
    jobTitle: 'Product Designer',
    company: 'DesignStudio',
    appliedDate: '2026-11-21',
    stage: 'Interviewing',
    status: 'Active',
  },
]

function StatCard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  color,
}: StatData) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={cn('h-4 w-4', color)} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-1 mt-1">
          <span
            className={cn(
              'text-xs font-medium',
              changeType === 'increase' ? 'text-green-600' : 'text-red-600'
            )}
          >
            {changeType === 'increase' ? <ArrowUpRight className="h-3 w-3" /> : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {change} from last month
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

function ApplicationsByStageChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Applications by Stage</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={applicationsByStage}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {applicationsByStage.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [Number(value ?? 0), 'applications']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-4 mt-4">
          {applicationsByStage.map((item) => (
            <div key={item.name} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-muted-foreground">{item.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function JobLevelChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Job Level Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={jobLevelData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis
                dataKey="name"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={false}
              />
              <Tooltip
                formatter={(value) => [Number(value ?? 0), 'jobs']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Bar
                dataKey="value"
                radius={[4, 4, 0, 0]}
                barSize={50}
              >
                {jobLevelData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-4 mt-4">
          {jobLevelData.map((item) => (
            <div key={item.name} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-muted-foreground">{item.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function MonthlyHiresChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Monthly Hires</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyHires}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis
                dataKey="month"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={false}
              />
              <Tooltip
                formatter={(value) => [Number(value ?? 0), 'hires']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="hires"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7, strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function RecentJobPostsTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Job Posts</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Job Title
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Company
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Location
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Type
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Posted
                </th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Applicants
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {recentJobPosts.map((job) => (
                <tr
                  key={job.id}
                  className="border-b border-border/50 hover:bg-accent/50 transition-colors"
                >
                  <td className="py-4 px-4">
                    <div className="font-medium">{job.title}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span>{job.company}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{job.location}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <Badge variant="secondary">{job.type}</Badge>
                  </td>
                  <td className="py-4 px-4 text-muted-foreground">
                    {job.postedDate}
                  </td>
                  <td className="py-4 px-4 text-right font-medium">{job.applicants}</td>
                  <td className="py-4 px-4">
                    <Badge
                      variant={job.status === 'Active' ? 'default' : 'secondary'}
                    >
                      {job.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

function RecentApplicantsTable() {
  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'Applied':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
      case 'Screening':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
      case 'Interviewing':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
      case 'Offer':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Recent Applicants</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Candidate
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Position
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Applied
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Stage
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {recentApplicants.map((applicant) => (
                <tr
                  key={applicant.id}
                  className="border-b border-border/50 hover:bg-accent/50 transition-colors"
                >
                  <td className="py-4 px-4">
                    <div>
                      <div className="font-medium">{applicant.name}</div>
                      <div className="text-sm text-muted-foreground">{applicant.email}</div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div>
                      <div className="font-medium">{applicant.jobTitle}</div>
                      <div className="text-sm text-muted-foreground">{applicant.company}</div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-muted-foreground">
                    {applicant.appliedDate}
                  </td>
                  <td className="py-4 px-4">
                    <Badge variant="secondary" className={getStageColor(applicant.stage)}>
                      {applicant.stage}
                    </Badge>
                  </td>
                  <td className="py-4 px-4">
                    <Badge
                      variant={applicant.status === 'Active' ? 'default' : 'secondary'}
                    >
                      {applicant.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export function RecruiterDashboardPage() {
  return (
    <div className="min-h-svh bg-background">
      <RecruiterSidebar />
      <div className="md:pl-64">
        <main className="p-4 md:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Overview of your recruitment pipeline and key metrics
            </p>
          </div>

          {/* Stats Cards - Row 1: 4 cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            {statsData.map((stat) => (
              <StatCard key={stat.title} {...stat} />
            ))}
          </div>

          {/* Charts Row - Row 2: 2 charts */}
          <div className="grid gap-4 lg:grid-cols-2 mb-8">
            <ApplicationsByStageChart />
            <JobLevelChart />
          </div>

          {/* Bottom section: 2x2 grid - Recent Applicants spans the full right column */}
          <div className="grid gap-4 md:grid-cols-[2fr_1fr] md:grid-rows-2">
            {/* Row 1, Left: Recent Job Posts */}
            <div className="md:col-start-1 md:row-start-1">
              <RecentJobPostsTable />
            </div>

            {/* Row 2, Left: Monthly Hires */}
            <div className="md:col-start-1 md:row-start-2">
              <MonthlyHiresChart />
            </div>

            {/* Right column: Recent Applicants spans both rows */}
            <div className="md:col-start-2 md:row-start-1 md:row-span-2">
              <RecentApplicantsTable />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}