
export const ONBOARDING_STEPS = [
  {
    number: 1,
    title: "Personal Details",
    subtitle: "Let's get to know you",
    description: "Tell us a little about yourself.",
  },
  {
    number: 2,
    title: "About Yourself",
    subtitle: "Tell your story",
    description: "What makes you unique?",
  },
  {
    number: 3,
    title: "Your Interests",
    subtitle: "What do you love?",
    description: "Find people who share your passions.",
  },
  {
    number: 4,
    title: "Dating Preferences",
    subtitle: "Your ideal connection",
    description: "Choose who you would like to meet.",
  },
  {
    number: 5,
    title: "Your Photos",
    subtitle: "Show your personality",
    description: "Add your favorite profile photos.",
  },
];

export const RELATIONSHIP_GOALS = [
  {
    value: "long_term",
    label: "Long-term Relationship",
    description: "Looking for something meaningful",
    icon: "heart",
  },
  {
    value: "marriage",
    label: "Marriage",
    description: "Building a future together",
    icon: "ring",
  },
  {
    value: "short_term",
    label: "Short-term Dating",
    description: "Getting to know new people",
    icon: "sparkle",
  },
  {
    value: "friendship",
    label: "Friendship",
    description: "Meeting people and making friends",
    icon: "users",
  },
  {
    value: "figuring_out",
    label: "Still Figuring It Out",
    description: "Exploring meaningful possibilities",
    icon: "compass",
  },
];

export const GENDER_OPTIONS = [
  { value: "man", label: "Men" },
  { value: "woman", label: "Women" },
  { value: "nonbinary", label: "Nonbinary People" },
  { value: "other", label: "Other" },
];

export const INTEREST_OPTIONS = [
  { name: "Travel", icon: "travel" },
  { name: "Music", icon: "music" },
  { name: "Photography", icon: "photo" },
  { name: "Movies", icon: "movies" },
  { name: "Fitness", icon: "fitness" },
  { name: "Cooking", icon: "cooking" },
  { name: "Reading", icon: "reading" },
  { name: "Gaming", icon: "gaming" },
  { name: "Nature", icon: "nature" },
  { name: "Coffee", icon: "coffee" },
  { name: "Dancing", icon: "dancing" },
  { name: "Art", icon: "art" },
  { name: "Sports", icon: "sports" },
  { name: "Animals", icon: "animals" },
  { name: "Fashion", icon: "fashion" },
  { name: "Technology", icon: "technology" },
  { name: "Hiking", icon: "hiking" },
  { name: "Yoga", icon: "yoga" },
  { name: "Food", icon: "food" },
  { name: "Volunteering", icon: "volunteer" },
  { name: "Writing", icon: "writing" },
  { name: "Beach", icon: "beach" },
  { name: "Road Trips", icon: "road" },
  { name: "Meditation", icon: "meditation" },
];

export const INITIAL_PROFILE = {
  displayName: "",
  bio: "",
  occupation: "",
  education: "",
  location: {
    country: "",
    state: "",
    city: "",
  },
  relationshipGoal: "",
  interests: [],
  preferences: {
    minAge: 30,
    maxAge: 50,
    maxDistanceKm: 161,
    showMe: [],
  },
  photos: [],
  onboarding: {
    currentStep: 1,
    completed: false,
  },
  completionPercentage: 0,
};

export const mapProfileToForm = (profile) => ({
  displayName: profile?.displayName || "",
  bio: profile?.bio || "",
  occupation: profile?.occupation || "",
  education: profile?.education || "",
  location: {
    country: profile?.location?.country || "",
    state: profile?.location?.state || "",
    city: profile?.location?.city || "",
  },
  relationshipGoal: profile?.relationshipGoal || "",
  interests: profile?.interests || [],
  preferences: {
    minAge: Math.max(30, profile?.preferences?.minAge ?? 30),
    maxAge: Math.max(30, profile?.preferences?.maxAge ?? 50),
    maxDistanceKm:
      profile?.preferences?.maxDistanceKm ?? 161,
    showMe: profile?.preferences?.showMe || [],
  },
  photos: profile?.photos || [],
  onboarding: {
    currentStep:
      profile?.onboarding?.currentStep || 1,
    completed: Boolean(profile?.onboarding?.completed),
  },
  completionPercentage:
    profile?.completionPercentage || 0,
});
