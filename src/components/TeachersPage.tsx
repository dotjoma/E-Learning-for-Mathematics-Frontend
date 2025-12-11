import { Card, CardContent } from "@/components/ui/card";
import { Users, BarChart, FileText, Settings } from "lucide-react";

export function TeachersPage() {
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8 text-center">
        <h1 className="mb-4">Teachers Portal</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Empower your teaching with comprehensive tools to manage classes, track student progress, and deliver engaging math lessons.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <Users className="w-10 h-10 text-blue-600 mb-4" />
            <h3 className="mb-2">Class Management</h3>
            <p className="text-slate-600 mb-4">
              Efficiently organize and manage multiple classes with our intuitive dashboard.
            </p>
            <ul className="space-y-2 text-slate-600">
              <li>• Student roster management</li>
              <li>• Attendance tracking</li>
              <li>• Grade organization</li>
              <li>• Parent communication</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <BarChart className="w-10 h-10 text-blue-600 mb-4" />
            <h3 className="mb-2">Performance Analytics</h3>
            <p className="text-slate-600 mb-4">
              Gain insights into individual and class-wide performance with detailed analytics.
            </p>
            <ul className="space-y-2 text-slate-600">
              <li>• Real-time progress tracking</li>
              <li>• Identify struggling students</li>
              <li>• Class performance metrics</li>
              <li>• Custom reports</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <FileText className="w-10 h-10 text-blue-600 mb-4" />
            <h3 className="mb-2">Lesson Planning</h3>
            <p className="text-slate-600 mb-4">
              Access a comprehensive library of lessons aligned with Philippine curriculum standards.
            </p>
            <ul className="space-y-2 text-slate-600">
              <li>• Pre-built lesson templates</li>
              <li>• Customizable content</li>
              <li>• Assignment creation</li>
              <li>• Assessment tools</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <Settings className="w-10 h-10 text-blue-600 mb-4" />
            <h3 className="mb-2">Customization Tools</h3>
            <p className="text-slate-600 mb-4">
              Tailor the learning experience to meet the unique needs of your students.
            </p>
            <ul className="space-y-2 text-slate-600">
              <li>• Differentiated instruction</li>
              <li>• Adaptive assessments</li>
              <li>• Individual learning paths</li>
              <li>• Custom grading rubrics</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="bg-blue-50 p-8 rounded-xl mb-6">
        <h2 className="mb-4 text-center">Key Features for Educators</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="text-center">
            <div className="text-blue-600 mb-2">📊</div>
            <p>Automated grading saves hours of work</p>
          </div>
          <div className="text-center">
            <div className="text-blue-600 mb-2">📱</div>
            <p>Mobile-friendly for on-the-go access</p>
          </div>
          <div className="text-center">
            <div className="text-blue-600 mb-2">🔒</div>
            <p>PDPA-compliant data security</p>
          </div>
        </div>
      </div>
    </div>
  );
}
