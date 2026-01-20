import { toast } from 'react-toastify';

/**
 * Handle credit-related errors from API responses
 * @param {object} error - Axios error object
 * @param {function} navigate - React Router navigate function (optional)
 * @returns {boolean} - Returns true if it was a credit error, false otherwise
 */
export const handleCreditError = (error, navigate = null) => {
    // Check if it's a credit error (403 status)
    if (error.response && error.response.status === 403) {
        const data = error.response.data;

        // Check if it's specifically about credits
        if (data.message && data.message.toLowerCase().includes('credit')) {
            const currentCredits = data.currentCredits || 0;
            const requiredCredits = data.requiredCredits || 0;
            const operation = data.operation || 'this feature';

            // Show error toast with custom message
            toast.error(
                <div>
                    <strong>Insufficient Credits!</strong>
                    <p>You need <strong>{requiredCredits} credit{requiredCredits > 1 ? 's' : ''}</strong> to use {operation}.</p>
                    <p>Current balance: <strong>{currentCredits} credit{currentCredits !== 1 ? 's' : ''}</strong></p>
                    {navigate && <button
                        onClick={() => navigate('/buy-credits')}
                        style={{
                            marginTop: '10px',
                            padding: '5px 15px',
                            background: '#f59e0b',
                            color: 'white',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer'
                        }}
                    >
                        Buy Credits
                    </button>}
                </div>,
                {
                    position: "top-center",
                    autoClose: 6000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                }
            );

            return true;
        }
    }

    return false;
};

/**
 * Show success message after credit deduction
 * @param {number} creditsDeducted - Number of credits deducted
 * @param {number} remainingCredits - Remaining credit balance
 * @param {string} operation - Name of the operation
 */
export const showCreditDeductionSuccess = (creditsDeducted, remainingCredits, operation) => {
    toast.success(
        <div>
            <strong>Success!</strong>
            <p>{operation} completed.</p>
            <p style={{ fontSize: '12px', marginTop: '5px', opacity: 0.8 }}>
                {creditsDeducted} credit{creditsDeducted !== 1 ? 's' : ''} used.
                Remaining: <strong>{remainingCredits}</strong>
            </p>
        </div>,
        {
            position: "bottom-right",
            autoClose: 3000,
        }
    );
};

/**
 * Check if user has enough credits before attempting operation
 * @param {number} currentCredits - User's current credit balance
 * @param {number} requiredCredits - Credits required for operation
 * @param {string} operationName - Name of the operation
 * @param {function} navigate - Navigate function to redirect to buy credits
 * @returns {boolean} - True if user has enough credits
 */
export const checkCreditsBeforeOperation = (currentCredits, requiredCredits, operationName, navigate) => {
    if (currentCredits < requiredCredits) {
        toast.warning(
            <div>
                <strong>Not Enough Credits!</strong>
                <p>You need <strong>{requiredCredits} credit{requiredCredits > 1 ? 's' : ''}</strong> for {operationName}.</p>
                <p>Current balance: <strong>{currentCredits}</strong></p>
                <button
                    onClick={() => navigate('/buy-credits')}
                    style={{
                        marginTop: '10px',
                        padding: '8px 20px',
                        background: 'linear-gradient(90deg, #f59e0b, #d97706)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    Purchase Credits Now
                </button>
            </div>,
            {
                position: "top-center",
                autoClose: false,
                closeOnClick: false,
            }
        );
        return false;
    }
    return true;
};

export default {
    handleCreditError,
    showCreditDeductionSuccess,
    checkCreditsBeforeOperation
};
