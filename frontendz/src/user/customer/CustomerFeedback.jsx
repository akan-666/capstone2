import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/layouts/Header';
import Footer from '../../components/layouts/Footer';
import useAuthStore from '../../store/useAuthStore';
import { User, Calendar, MessageSquare, Star, CheckCircle, Camera, X, PawPrint } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const CustomerFeedback = () => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  // Tagalog Comment: States para sa rating stars (half stars allowed, 0.5-5.0), comment text, file upload, at status alerts
  const [rating, setRating] = useState(5.0);
  const [comment, setComment] = useState('');
  const [attachedImage, setAttachedImage] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result); // base64 string representation ng image
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!comment || comment.trim() === '') {
      setError('Please write a brief comment about your experience.');
      return;
    }

    setError('');

    // Tagalog Comment: I-save ang customer feedback sa localStorage para sa admin dynamic dashboards
    const newFeedback = {
      id: 'FB-' + Date.now(),
      name: user?.name || (user?.email ? user.email.split('@')[0] : 'Valued Customer'),
      email: user?.email || 'customer@email.com',
      rating: rating,
      comment: comment,
      commentImage: attachedImage, // Base64 image field
      date: new Date().toLocaleDateString()
    };

    const stored = localStorage.getItem('customer_feedbacks');
    let list = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (err) {
        list = [];
      }
    }
    
    list.unshift(newFeedback);
    localStorage.setItem('customer_feedbacks', JSON.stringify(list));

    setIsSubmitted(true);
    setComment('');
    setAttachedImage(null);
  };

  return (
    <div className="min-h-screen bg-[#FCFBFA] font-sans antialiased text-slate-800 flex flex-col justify-between">
      <div>
        <Header />

        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar Navigation */}
          <aside className="lg:col-span-3 space-y-6">
            <nav className="bg-white rounded-3xl p-3 border border-slate-100 shadow-sm flex flex-col space-y-1">
              <Link
                to="/customer/profile"
                className="w-full py-3 px-4 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-all"
              >
                <User className="w-4 h-4" />
                <span>Personal Information</span>
              </Link>
              <Link
                to="/customer/pets"
                className="w-full py-3 px-4 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-all"
              >
                <PawPrint className="w-4 h-4" />
                <span>My Pets & Health Status</span>
              </Link>
              <Link
                to="/customer/appointments"
                className="w-full py-3 px-4 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Appointments</span>
              </Link>
              <Link
                to="/customer/feedback"
                className="w-full py-3 px-4 rounded-2xl text-xs font-black text-[#063B3F] bg-[#063B3F]/5 flex items-center gap-3 transition-all"
              >
                <MessageSquare className="w-4 h-4 text-[#063B3F]" />
                <span>Give Feedback</span>
              </Link>
            </nav>
          </aside>

          {/* Right Main Content */}
          <main className="lg:col-span-9 bg-white border border-slate-100 rounded-[2.5rem] p-8 md:p-10 shadow-sm">
            <div className="border-b border-slate-100 pb-8 mb-8">
              <h1 className="text-2xl font-black text-[#063B3F] tracking-tight">Share Your Experience</h1>
              {/* Lowercase/Sentence Case Text instead of ALL CAPS */}
              <p className="text-xs text-slate-400 font-semibold mt-1">
                Your feedback helps us improve our clinical services for everyone.
              </p>
            </div>

            {isSubmitted ? (
              <div className="py-12 text-center max-w-sm mx-auto space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-[#063B3F]">Feedback Submitted!</h3>
                  <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                    Thank you for sharing your experience. Your comments have been forwarded to the clinic administrator.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setIsSubmitted(false)}
                  className="rounded-xl px-6 py-2.5 mt-2 cursor-pointer"
                >
                  Submit Another Feedback
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
                    {error}
                  </div>
                )}

                {/* Star Rating Selector with Half Star Options and Click support */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-[#063B3F] block">
                    Rating Score
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((index) => {
                      const starValue = index;
                      const isFull = rating >= starValue;
                      const isHalf = rating >= starValue - 0.5 && rating < starValue;
                      
                      return (
                        <div key={index} className="relative w-8 h-8 flex cursor-pointer select-none">
                          {/* Click zone for left half star (.5 value) */}
                          <div 
                            onClick={() => setRating(starValue - 0.5)}
                            className="absolute left-0 top-0 w-1/2 h-full z-10"
                            title={`${starValue - 0.5} Stars`}
                          />
                          {/* Click zone for right half star (1.0 value) */}
                          <div 
                            onClick={() => setRating(starValue)}
                            className="absolute right-0 top-0 w-1/2 h-full z-10"
                            title={`${starValue} Stars`}
                          />
                          
                          {/* Custom SVG Half Star representation */}
                          <svg 
                            className="w-full h-full text-slate-200 select-none pointer-events-none" 
                            viewBox="0 0 24 24" 
                            fill="currentColor"
                          >
                            <path 
                              d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.4 8.168L12 18.896l-7.334 3.857 1.4-8.168L.132 9.21l8.2-1.192z" 
                              className="text-slate-200"
                            />
                            {isFull && (
                              <path 
                                d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.4 8.168L12 18.896l-7.334 3.857 1.4-8.168L.132 9.21l8.2-1.192z" 
                                className="text-amber-400 fill-amber-400"
                              />
                            )}
                            {isHalf && (
                              <g>
                                <clipPath id={`left-half-clip-${index}`}>
                                  <rect x="0" y="0" width="12" height="24" />
                                </clipPath>
                                <path 
                                  clipPath={`url(#left-half-clip-${index})`}
                                  d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.4 8.168L12 18.896l-7.334 3.857 1.4-8.168L.132 9.21l8.2-1.192z" 
                                  className="text-amber-400 fill-amber-400"
                                />
                              </g>
                            )}
                          </svg>
                        </div>
                      );
                    })}
                    <span className="text-xs font-black text-slate-500 ml-2">{rating.toFixed(1)} / 5.0</span>
                  </div>
                </div>

                {/* Comment Textarea - Sentence cases */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-[#063B3F] block">
                    Your Comments & Review
                  </label>
                  <textarea
                    rows="5"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us what you liked or how we can improve our service..."
                    className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-2xl p-4 text-xs font-semibold focus:outline-none transition-all placeholder:text-slate-300 resize-none leading-relaxed"
                  />
                </div>

                {/* Image upload preview widget */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-[#063B3F] block">
                    Attach Photo (Optional)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      accept="image/*"
                      id="feedback-image"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="feedback-image"
                      className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all flex items-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Choose Image</span>
                    </label>
                    {attachedImage && (
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200">
                        <img src={attachedImage} alt="Feedback preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setAttachedImage(null)}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="rounded-xl px-8 cursor-pointer shadow-md"
                >
                  Submit Feedback
                </Button>
              </form>
            )}
          </main>

        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CustomerFeedback;
