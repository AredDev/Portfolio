// src/hooks/usePortfolioData.js
import { useEffect, useState } from "react";
import {
  subscribeProjects,
  subscribeProfile,
  subscribeSkills,
  subscribeAcademic,
} from "../services/portfolioService";
import {
  DEFAULT_PROJECTS,
  DEFAULT_PROFILE,
  DEFAULT_SKILLS,
  DEFAULT_ACADEMIC,
} from "../data/defaultPortfolioData";

function mergeProfileWithFallback(remoteProfile) {
  if (!remoteProfile || typeof remoteProfile !== "object") {
    return DEFAULT_PROFILE;
  }
  return {
    phone: remoteProfile.phone?.trim() || DEFAULT_PROFILE.phone,
    email: remoteProfile.email?.trim() || DEFAULT_PROFILE.email,
    calendly: remoteProfile.calendly?.trim() || DEFAULT_PROFILE.calendly,
    // Les réseaux sociaux peuvent être volontairement laissés vides par l'admin
    github: typeof remoteProfile.github === "string" ? remoteProfile.github.trim() : DEFAULT_PROFILE.github,
    facebook: typeof remoteProfile.facebook === "string" ? remoteProfile.facebook.trim() : DEFAULT_PROFILE.facebook,
    linkedin: typeof remoteProfile.linkedin === "string" ? remoteProfile.linkedin.trim() : DEFAULT_PROFILE.linkedin,
    bioFr: remoteProfile.bioFr?.trim() || DEFAULT_PROFILE.bioFr,
    bioEn: remoteProfile.bioEn?.trim() || DEFAULT_PROFILE.bioEn,
    sloganFr: remoteProfile.sloganFr?.trim() || DEFAULT_PROFILE.sloganFr,
    sloganEn: remoteProfile.sloganEn?.trim() || DEFAULT_PROFILE.sloganEn,
    copyrightText: remoteProfile.copyrightText?.trim() || DEFAULT_PROFILE.copyrightText,
    dynamicCopyrightYear:
      typeof remoteProfile.dynamicCopyrightYear === "boolean"
        ? remoteProfile.dynamicCopyrightYear
        : DEFAULT_PROFILE.dynamicCopyrightYear,
    cvUrl: typeof remoteProfile.cvUrl === "string" ? remoteProfile.cvUrl.trim() : "",
    cvPublicId: typeof remoteProfile.cvPublicId === "string" ? remoteProfile.cvPublicId.trim() : "",
    cvJobTitle: remoteProfile.cvJobTitle?.trim() || DEFAULT_PROFILE.cvJobTitle,
    cvHobbies: remoteProfile.cvHobbies?.trim() || DEFAULT_PROFILE.cvHobbies,
  };
}

// Store partagé léger : évite les listeners Firebase dupliqués entre composants publics
let sharedState = {
  projects: DEFAULT_PROJECTS,
  profile: DEFAULT_PROFILE,
  skills: DEFAULT_SKILLS,
  academic: DEFAULT_ACADEMIC,
  loading: true,
  error: null,
};

const subscribers = new Set();
let activeUnsubs = [];
let initializedFlags = {
  projects: false,
  profile: false,
  skills: false,
  academic: false,
};

function emitChange() {
  subscribers.forEach((listener) => listener(sharedState));
}

function updateLoadingFlag(sectionKey) {
  initializedFlags[sectionKey] = true;
  if (
    initializedFlags.projects &&
    initializedFlags.profile &&
    initializedFlags.skills &&
    initializedFlags.academic
  ) {
    sharedState = { ...sharedState, loading: false };
  }
}

function startSharedListeners() {
  if (activeUnsubs.length > 0) return;

  const handleError = (err) => {
    sharedState = { ...sharedState, error: err, loading: false };
    emitChange();
  };

  const unsubProjects = subscribeProjects(
    (list) => {
      sharedState = {
        ...sharedState,
        projects: Array.isArray(list) && list.length > 0 ? list : DEFAULT_PROJECTS,
      };
      updateLoadingFlag("projects");
      emitChange();
    },
    handleError
  );

  const unsubProfile = subscribeProfile(
    (data) => {
      sharedState = {
        ...sharedState,
        profile: mergeProfileWithFallback(data),
      };
      updateLoadingFlag("profile");
      emitChange();
    },
    handleError
  );

  const unsubSkills = subscribeSkills(
    (list) => {
      sharedState = {
        ...sharedState,
        skills: Array.isArray(list) && list.length > 0 ? list : DEFAULT_SKILLS,
      };
      updateLoadingFlag("skills");
      emitChange();
    },
    handleError
  );

  const unsubAcademic = subscribeAcademic(
    (list) => {
      sharedState = {
        ...sharedState,
        academic: Array.isArray(list) && list.length > 0 ? list : DEFAULT_ACADEMIC,
      };
      updateLoadingFlag("academic");
      emitChange();
    },
    handleError
  );

  activeUnsubs = [unsubProjects, unsubProfile, unsubSkills, unsubAcademic];
}

function stopSharedListenersIfUnused() {
  if (subscribers.size > 0) return;
  activeUnsubs.forEach((unsub) => {
    try {
      unsub();
    } catch {
      // ignore cleanup error
    }
  });
  activeUnsubs = [];
  initializedFlags = {
    projects: false,
    profile: false,
    skills: false,
    academic: false,
  };
}

export function usePortfolioData() {
  const [state, setState] = useState(sharedState);

  useEffect(() => {
    subscribers.add(setState);
    startSharedListeners();
    setState(sharedState);

    return () => {
      subscribers.delete(setState);
      stopSharedListenersIfUnused();
    };
  }, []);

  return state;
}

export default usePortfolioData;
