import { Card, CardContent } from "@/components/ui/card";
import { Eye, MessageCircle, Calendar, TrendingUp } from "lucide-react";

export function ParentsPage() {
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8 text-center">
        <h1 className="mb-4">Parents Portal</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Stay connected with your child's learning journey. Track progress, communicate with teachers, and support their mathematical growth.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <Eye className="w-10 h-10 text-blue-600 mb-4" />
            <h3 className="mb-2">Monitor Progress</h3>
            <p className="text-slate-600 mb-4">
              View detailed reports on your child's performance, completed lessons, and test scores in real-time.
            </p>
            <ul className="space-y-2 text-slate-600">
              <li>• Weekly progress reports</li>
              <li>• Assignment completion status</li>
              <li>• Skill assessment results</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <MessageCircle className="w-10 h-10 text-blue-600 mb-4" />
            <h3 className="mb-2">Teacher Communication</h3>
            <p className="text-slate-600 mb-4">
              Connect directly with your child's teachers through our secure messaging system.
            </p>
            <ul className="space-y-2 text-slate-600">
              <li>• Direct messaging</li>
              <li>• Progress discussions</li>
              <li>• Schedule meetings</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <Calendar className="w-10 h-10 text-blue-600 mb-4" />
            <h3 className="mb-2">Learning Schedule</h3>
            <p className="text-slate-600 mb-4">
              Keep track of assignments, tests, and upcoming lessons with our integrated calendar.
            </p>
            <ul className="space-y-2 text-slate-600">
              <li>• Homework deadlines</li>
              <li>• Test schedules</li>
              <li>• Live class timings</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <TrendingUp className="w-10 h-10 text-blue-600 mb-4" />
            <h3 className="mb-2">Growth Insights</h3>
            <p className="text-slate-600 mb-4">
              Understand your child's strengths and areas for improvement with detailed analytics.
            </p>
            <ul className="space-y-2 text-slate-600">
              <li>• Skill progression charts</li>
              <li>• Personalized recommendations</li>
              <li>• Comparison with grade level</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="bg-blue-50 p-8 rounded-xl text-center">
        <h2 className="mb-4">Supporting Your Child's Success</h2>
        <p className="text-slate-600 max-w-2xl mx-auto mb-6">
          Research shows that parental involvement significantly improves student achievement. Our platform makes it easy to stay engaged with your child's education.
        </p>
      </div>
    </div>
  );
}
