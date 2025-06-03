import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function DataQualityPanel() {
  const qualityMetrics = [
    {
      label: "Clean Data",
      percentage: 94.2,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-600/5",
      iconBgColor: "bg-green-600/10",
    },
    {
      label: "Needs Review",
      percentage: 4.1,
      icon: AlertTriangle,
      color: "text-orange-600",
      bgColor: "bg-orange-600/5",
      iconBgColor: "bg-orange-600/10",
    },
    {
      label: "Failed",
      percentage: 1.7,
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-600/5",
      iconBgColor: "bg-red-600/10",
    },
  ];

  const validationMetrics = [
    { label: "Duplicate Detection", percentage: 80 },
    { label: "Schema Validation", percentage: 98 },
    { label: "Data Completeness", percentage: 92 },
  ];

  return (
    <Card className="bg-white border-slate-200">
      <CardHeader className="border-b border-slate-200">
        <CardTitle className="text-lg font-semibold text-slate-900">Data Quality Insights</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {qualityMetrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <div key={index} className={`text-center p-4 ${metric.bgColor} rounded-lg`}>
                <div className={`w-12 h-12 ${metric.iconBgColor} rounded-full flex items-center justify-center mx-auto mb-2`}>
                  <Icon className={`${metric.color} h-6 w-6`} />
                </div>
                <p className={`text-2xl font-bold ${metric.color}`}>{metric.percentage}%</p>
                <p className="text-sm text-slate-600">{metric.label}</p>
              </div>
            );
          })}
        </div>
        
        <div className="space-y-4">
          {validationMetrics.map((metric, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="text-sm text-slate-600 min-w-0 flex-1">{metric.label}</span>
              <div className="flex items-center space-x-3 flex-shrink-0">
                <Progress 
                  value={metric.percentage} 
                  className="w-32 h-2"
                />
                <span className="text-sm font-medium text-slate-900 w-10 text-right">
                  {metric.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
