import React, { useState, useEffect } from 'react';
import { useAPI } from '../contextAPI';
import { useProfile } from '../context/ProfileContext';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { 
  FiHelpCircle, 
  FiX, 
  FiCheck, 
  FiCreditCard, 
  FiArrowLeft,
  FiStar,
  FiRefreshCw,
  FiTrendingUp,
  FiAward,
  FiZap,
  FiShield,
  FiUsers
} from 'react-icons/fi';

const CreditPurchase = () => {
    const { getCreditPackages, createCheckoutSession, credits, refreshCredits, user } = useAPI();
    const { profileData } = useProfile();
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState(null);
    const [error, setError] = useState(null);
    const [showInstructions, setShowInstructions] = useState(false);
    const navigate = useNavigate();

    // Calculate profile progress
    const calculateProfileProgress = () => {
        if (!profileData) return 0;
        
        let completed = 0;
        let total = 0;

        const userInfoFields = ['firstName', 'lastName', 'email', 'AboutMe', 'desiredJobTitle'];
        total += userInfoFields.length;
        userInfoFields.forEach(field => {
            if (profileData.userInfo?.[field]?.toString().trim()) completed++;
        });

        if (profileData.education?.length > 0) completed++;
        total++;

        if (profileData.experience?.length > 0) completed++;
        total++;

        if (profileData.skills?.length > 0) completed++;
        total++;

        if (profileData.projects?.length > 0) completed++;
        total++;

        if (profileData.certifications?.length > 0) completed++;
        total++;

        return Math.round((completed / total) * 100);
    };

    const profileProgress = calculateProfileProgress();

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        
        fetchPackages();
        refreshCredits();

        const hasSeenInstructions = localStorage.getItem('hasSeenCreditInstructions');
        if (!hasSeenInstructions) {
            setShowInstructions(true);
            localStorage.setItem('hasSeenCreditInstructions', 'true');
        }
    }, [user]);

    const fetchPackages = async () => {
        try {
            const response = await getCreditPackages();
            setPackages(response.data);
        } catch (error) {
            console.error('Error fetching packages:', error);
            setError('Failed to load credit packages');
        }
    };

    const handlePurchase = async (packageId) => {
        setLoading(true);
        setSelectedPackage(packageId);
        setError(null);

        try {
            const response = await createCheckoutSession(packageId);
            window.location.href = response.data.url;
        } catch (error) {
            console.error('Error creating checkout session:', error);
            setError(error.response?.data?.message || 'Failed to create checkout session. Please try again.');
            setLoading(false);
            setSelectedPackage(null);
        }
    };

    const InstructionsModal = () => (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 rounded-t-2xl">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                            <FiHelpCircle size={28} />
                            How Credits Work
                        </h2>
                        <button
                            onClick={() => setShowInstructions(false)}
                            className="text-white hover:text-gray-200 transition-colors"
                        >
                            <FiX size={24} />
                        </button>
                    </div>
                </div>
                
                <div className="p-6 space-y-6">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-800">Understanding Credit System</h3>
                        
                        <div className="space-y-3">
                            <div className="flex items-start gap-4">
                                <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
                                    1
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-800">What are Credits?</h4>
                                    <p className="text-gray-600 text-sm">
                                        Credits are virtual currency used to access premium features on our platform.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
                                    2
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-800">Credit Usage</h4>
                                    <p className="text-gray-600 text-sm">
                                        <strong>Premium Resume Analysis:</strong> 2 credits<br />
                                        <strong>Premium Resume Generation:</strong> 1 credit<br />
                                        <strong>Resume Rewriting:</strong> 1 credit
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
                                    3
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-800">No Expiration</h4>
                                    <p className="text-gray-600 text-sm">Your credits never expire. Use them whenever you need premium features.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0 mt-1">
                                    4
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-800">Secure Payment</h4>
                                    <p className="text-gray-600 text-sm">All payments are processed securely through Stripe with 256-bit encryption.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
                        <h4 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
                            <FiCheck className="text-green-500" />
                            Credit Features Summary
                        </h4>
                        <ul className="text-sm text-purple-700 space-y-1">
                            <li className="flex items-start gap-2">
                                <FiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={14} />
                                <span>Instant delivery after purchase</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <FiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={14} />
                                <span>One-time purchase, no subscription required</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <FiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={14} />
                                <span>Unlimited lifetime access to purchased credits</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <FiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={14} />
                                <span>7-day refund policy for unused credits</span>
                            </li>
                        </ul>
                    </div>

                    <div className="flex justify-center pt-4">
                        <button
                            onClick={() => setShowInstructions(false)}
                            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 transition-colors shadow-lg hover:shadow-xl"
                        >
                            <FiCreditCard size={18} />
                            Start Purchasing Credits
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-b from-purple-800 to-indigo-900 text-white">
            <Header 
                currentPage="buy-credits"
                profileData={profileData}
                profileProgress={profileProgress}
                credits={credits}
            />

            <div className="pt-14 sm:pt-16 px-6 py-12">
                <div className="max-w-7xl mx-auto w-full">
                    {/* Header Section */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 mt-4">
                            Purchase Credits
                        </h1>
                        <p className="text-lg text-slate-300">
                            Unlock premium features and boost your career potential
                        </p>
                    </div>

                    {/* Current Credit Balance */}
                    <div className="max-w-md mx-auto mb-8">
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-xl">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 p-3 rounded-full">
                                        <FiCreditCard size={24} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-300">Current Balance</p>
                                        <p className="text-3xl font-bold text-white">{credits}</p>
                                        <p className="text-sm text-gray-400">Credits Available</p>
                                    </div>
                                </div>
                                
                                {credits < 5 && (
                                    <div className="text-center">
                                        <div className="bg-gradient-to-r from-red-900/40 to-red-800/30 px-3 py-1.5 rounded-lg border border-red-700">
                                            <p className="text-red-300 text-sm font-medium">Low Balance</p>
                                            <p className="text-red-400 text-xs">Consider purchasing more</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="max-w-2xl mx-auto mb-8">
                            <div className="bg-gradient-to-r from-red-900/50 to-red-800/30 border border-red-700 rounded-xl p-4">
                                <div className="flex items-center gap-3">
                                    <div className="bg-red-500/20 p-2 rounded-lg">
                                        <FiX className="text-red-300" size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-red-200">Purchase Error</h4>
                                        <p className="text-sm text-red-300 mt-1">{error}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Credit Packages */}
                    <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-12">
                        {packages.map((pkg, index) => (
                            <div
                                key={pkg.id}
                                className={`bg-white/10 backdrop-blur-sm rounded-xl border-2 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${
                                    index === 1 
                                        ? 'border-yellow-500 relative shadow-lg' 
                                        : 'border-white/20'
                                }`}
                            >
                                {/* Best Value Badge */}
                                {index === 1 && (
                                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-bold px-4 py-1.5 rounded-full text-xs shadow-lg flex items-center gap-1">
                                            <FiStar size={12} />
                                            <span>RECOMMENDED</span>
                                        </div>
                                    </div>
                                )}

                                <div className="p-6">
                                    {/* Package Name */}
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-xl font-bold text-white">{pkg.name}</h3>
                                        {index === 1 && (
                                            <div className="bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 px-2 py-1 rounded text-xs text-yellow-300 border border-yellow-500/30">
                                                Best Value
                                            </div>
                                        )}
                                    </div>

                                    {/* Credit Count */}
                                    <div className="mb-6 text-center">
                                        <div className="inline-flex items-center gap-2 bg-black/30 px-4 py-3 rounded-lg">
                                            <FiCreditCard className="text-yellow-400" size={20} />
                                            <span className="text-4xl font-bold text-white">{pkg.credits}</span>
                                            <span className="text-lg text-gray-300">Credits</span>
                                        </div>
                                        <p className="text-gray-400 text-sm mt-2">{pkg.description}</p>
                                    </div>

                                    {/* Price */}
                                    <div className="mb-6 text-center">
                                        <span className="text-5xl font-bold text-white">
                                            ${pkg.amountInDollars}
                                        </span>
                                        {pkg.credits > 10 && (
                                            <p className="text-green-400 text-sm font-semibold mt-1">
                                                Save ${(pkg.credits * 2 - pkg.amountInDollars).toFixed(2)}
                                            </p>
                                        )}
                                    </div>

                                    {/* Features */}
                                    <div className="mb-6 space-y-2">
                                        <div className="flex items-center gap-2 text-gray-300">
                                            <FiCheck className="text-green-400" size={16} />
                                            <span className="text-sm">Premium Resume Templates</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-300">
                                            <FiCheck className="text-green-400" size={16} />
                                            <span className="text-sm">AI Resume Analysis</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-300">
                                            <FiCheck className="text-green-400" size={16} />
                                            <span className="text-sm">Smart Rewriting</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-300">
                                            <FiCheck className="text-green-400" size={16} />
                                            <span className="text-sm">Priority Support</span>
                                        </div>
                                    </div>

                                    {/* Purchase Button */}
                                    <button
                                        onClick={() => handlePurchase(pkg.id)}
                                        disabled={loading && selectedPackage === pkg.id}
                                        className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 ${
                                            index === 1
                                                ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white'
                                                : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white'
                                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                                    >
                                        {loading && selectedPackage === pkg.id ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <FiRefreshCw className="animate-spin h-5 w-5" />
                                                Processing...
                                            </span>
                                        ) : (
                                            `Purchase - $${pkg.amountInDollars}`
                                        )}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                 

                 

                </div>
            </div>

            {/* Help Button */}
            <button
                onClick={() => setShowInstructions(true)}
                className="fixed z-40 bg-gradient-to-r from-purple-600 to-indigo-700 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
                title="How credits work"
                style={{
                    bottom: '1.5rem',
                    right: '1.5rem',
                }}
            >
                <FiHelpCircle size={24} />
            </button>

            {/* Instructions Modal */}
            {showInstructions && <InstructionsModal />}
        </div>
    );
};

export default CreditPurchase;