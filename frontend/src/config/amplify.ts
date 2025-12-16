// AWS Amplify configuration for Cognito

const isLocal = import.meta.env.DEV;

export const amplifyConfig = {
  Auth: {
    Cognito: {
      userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID || 'us-east-1_localpool',
      userPoolClientId: import.meta.env.VITE_COGNITO_CLIENT_ID || 'localclientid',
      loginWith: {
        email: true,
      },
      signUpVerificationMethod: 'code' as const,
      userAttributes: {
        email: {
          required: true,
        },
      },
      passwordFormat: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireNumbers: true,
      },
    },
  },
};

// API configuration
export const apiConfig = {
  baseUrl: isLocal ? '' : import.meta.env.VITE_API_BASE_URL,
  cloudFrontUrl: import.meta.env.VITE_CLOUDFRONT_URL || 'http://localhost:4566/sitealike-screenshots-local',
};
