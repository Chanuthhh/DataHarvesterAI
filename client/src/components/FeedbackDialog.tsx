import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star, MessageSquare, TrendingUp } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface FeedbackDialogProps {
  isOpen: boolean;
  onClose: () => void;
  type: "course-review" | "platform-feedback" | "satisfaction-survey";
  courseId?: number;
  courseTitle?: string;
}

export function FeedbackDialog({ isOpen, onClose, type, courseId, courseTitle }: FeedbackDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Course Review State
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [contentQuality, setContentQuality] = useState(5);
  const [difficultyRating, setDifficultyRating] = useState(3);
  const [wouldRecommend, setWouldRecommend] = useState(true);

  // Platform Feedback State
  const [feedbackType, setFeedbackType] = useState("improvement");
  const [feedbackCategory, setFeedbackCategory] = useState("content");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackRating, setFeedbackRating] = useState(5);

  // Satisfaction Survey State
  const [overallSatisfaction, setOverallSatisfaction] = useState(5);
  const [easeOfUse, setEaseOfUse] = useState(5);
  const [surveyContentQuality, setSurveyContentQuality] = useState(5);
  const [npsScore, setNpsScore] = useState(10);
  const [mostValuable, setMostValuable] = useState("");
  const [leastValuable, setLeastValuable] = useState("");
  const [suggestions, setSuggestions] = useState("");

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      let endpoint = "";
      if (type === "course-review") endpoint = "/api/course-reviews";
      else if (type === "platform-feedback") endpoint = "/api/platform-feedback";
      else endpoint = "/api/satisfaction-surveys";

      const response = await apiRequest("POST", endpoint, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: type === "course-review" ? "Thank you for your review!" : "Thank you for your feedback!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/course-reviews"] });
      onClose();
      resetForm();
    },
    onError: (error) => {
      console.error("Error submitting:", error);
      toast({
        title: "Error",
        description: "Failed to submit. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setRating(5);
    setReview("");
    setContentQuality(5);
    setDifficultyRating(3);
    setWouldRecommend(true);
    setFeedbackMessage("");
    setOverallSatisfaction(5);
    setSuggestions("");
  };

  const handleSubmit = () => {
    if (type === "course-review") {
      submitMutation.mutate({
        courseId,
        courseTitle,
        rating,
        review,
        contentQuality,
        difficultyRating,
        wouldRecommend,
      });
    } else if (type === "platform-feedback") {
      submitMutation.mutate({
        feedbackType,
        category: feedbackCategory,
        message: feedbackMessage,
        rating: feedbackRating,
      });
    } else {
      submitMutation.mutate({
        surveyType: "course_completion",
        overallSatisfaction,
        easeOfUse,
        contentQuality: surveyContentQuality,
        recommendationLikelihood: npsScore,
        mostValuableFeature: mostValuable,
        leastValuableFeature: leastValuable,
        suggestions,
      });
    }
  };

  const StarRating = ({ value, onChange }: { value: number; onChange: (val: number) => void }) => (
    <div className="flex gap-1" data-testid={`star-rating-${value}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-6 w-6 cursor-pointer transition-colors ${
            star <= value ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
          onClick={() => onChange(star)}
          data-testid={`star-${star}`}
        />
      ))}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="feedback-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {type === "course-review" && <Star className="h-5 w-5" />}
            {type === "platform-feedback" && <MessageSquare className="h-5 w-5" />}
            {type === "satisfaction-survey" && <TrendingUp className="h-5 w-5" />}
            {type === "course-review" && "Rate This Course"}
            {type === "platform-feedback" && "Send Feedback"}
            {type === "satisfaction-survey" && "Quick Survey"}
          </DialogTitle>
          <DialogDescription>
            {type === "course-review" && "Help others by sharing your experience"}
            {type === "platform-feedback" && "Help us improve the platform"}
            {type === "satisfaction-survey" && "Your feedback helps us improve"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {type === "course-review" && (
            <>
              <div>
                <Label>Overall Rating</Label>
                <StarRating value={rating} onChange={setRating} />
              </div>

              <div>
                <Label>Your Review</Label>
                <Textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="Share your thoughts about this course..."
                  className="min-h-[100px]"
                  data-testid="review-textarea"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Content Quality</Label>
                  <StarRating value={contentQuality} onChange={setContentQuality} />
                </div>
                <div>
                  <Label>Difficulty (1=Easy, 5=Hard)</Label>
                  <StarRating value={difficultyRating} onChange={setDifficultyRating} />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={wouldRecommend}
                  onChange={(e) => setWouldRecommend(e.target.checked)}
                  className="h-4 w-4"
                  data-testid="recommend-checkbox"
                />
                <Label>I would recommend this course to others</Label>
              </div>
            </>
          )}

          {type === "platform-feedback" && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Feedback Type</Label>
                  <Select value={feedbackType} onValueChange={setFeedbackType}>
                    <SelectTrigger data-testid="feedback-type-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bug">Bug Report</SelectItem>
                      <SelectItem value="feature">Feature Request</SelectItem>
                      <SelectItem value="improvement">Improvement</SelectItem>
                      <SelectItem value="general">General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Category</Label>
                  <Select value={feedbackCategory} onValueChange={setFeedbackCategory}>
                    <SelectTrigger data-testid="feedback-category-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ui">User Interface</SelectItem>
                      <SelectItem value="content">Content</SelectItem>
                      <SelectItem value="performance">Performance</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Your Feedback</Label>
                <Textarea
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  placeholder="Tell us what's on your mind..."
                  className="min-h-[120px]"
                  data-testid="feedback-textarea"
                />
              </div>

              <div>
                <Label>Overall Satisfaction</Label>
                <StarRating value={feedbackRating} onChange={setFeedbackRating} />
              </div>
            </>
          )}

          {type === "satisfaction-survey" && (
            <>
              <div>
                <Label>Overall Satisfaction</Label>
                <StarRating value={overallSatisfaction} onChange={setOverallSatisfaction} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Ease of Use</Label>
                  <StarRating value={easeOfUse} onChange={setEaseOfUse} />
                </div>
                <div>
                  <Label>Content Quality</Label>
                  <StarRating value={surveyContentQuality} onChange={setSurveyContentQuality} />
                </div>
              </div>

              <div>
                <Label>How likely are you to recommend us? (0-10)</Label>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={npsScore}
                    onChange={(e) => setNpsScore(parseInt(e.target.value))}
                    className="flex-1"
                    data-testid="nps-slider"
                  />
                  <span className="font-semibold w-8">{npsScore}</span>
                </div>
              </div>

              <div>
                <Label>What feature do you find most valuable?</Label>
                <Textarea
                  value={mostValuable}
                  onChange={(e) => setMostValuable(e.target.value)}
                  placeholder="E.g., AI Tutor, Diagnostic Quiz..."
                  className="min-h-[60px]"
                  data-testid="most-valuable-textarea"
                />
              </div>

              <div>
                <Label>What could we improve?</Label>
                <Textarea
                  value={suggestions}
                  onChange={(e) => setSuggestions(e.target.value)}
                  placeholder="Your suggestions..."
                  className="min-h-[80px]"
                  data-testid="suggestions-textarea"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose} data-testid="cancel-button">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitMutation.isPending}
            data-testid="submit-button"
          >
            {submitMutation.isPending ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
