import { EMAIL } from './general';

export enum OFFER_REQUISITION_TYPE {
	ORGANIZATION = 'org',
	FIXED = 'fixed',
}

export const APPLICATION_STAGES = {
	APPLICATION: 'Applications',
	APPLIED: 'Applied',
	REVIEWED: 'Reviewed',
	SHORTLISTED: 'Shortlisted',
	SHARED: 'Shared',
	INTERVIEW: 'Interview',
	TEST: 'Test',
	SELECTED: 'Selected',
	UNDER: 'Under Offer',
	HIRED: 'Hired',
	ON: 'On Boarding',
	UNSUCCESSFUL: 'Unsuccessful',
	JUNK: 'Junk',
};
export const INTERVIEW_TIME_TYPE = {
	FIXED: 'fixed',
	CALENDER: 'calender',
};
export const INTERVIEW_CHANNEL = { ONLINE: 'Online', FACE_TO_FACE: 'Face to Face' };
export const STAGE_ACTIONS = {
	APPLIED: 'applied',
	REVIEWED: 'reviewed',
	SHORTLISTED: 'shortlisted',
	SHARED: 'shared',
	INTERVIEW: 'Interview',
	TEST: 'test',
	CHECKLIST_WITH_UPLOAD: 'checklist_with_upload',
	OFFER_CYCLE: 'offer_cycle',
	HIRED: 'hired',
	MEDICAL_PROCESS_CHECKLIST: 'medical_process_checklist',
	VISA_APPLICATION_PROCESS_CHECKLIST: 'visa_application_process_checklist',
	UNSUCCESSFUL: 'unsuccessful',
	SUCCESSFUL: 'successful',
	INVIEWS: 'Inviews',
	JUNK: 'junk',
	PROFILE_APPROVAL: 'profile_approval',
	BOARDING_LIST: 'boarding_list',
	ASSESSMENT: 'assessment',
};

export const INTERVIEW_DURATIONS_CUSTOM = 'custom';
export const CHECKLIST_STATUS = {
	PENDING: 'pending',
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	CONFIRMED: 'confirmed',
};
export const CHECKLIST_STATUS_CODE = {
	PENDING: 2,
	ACCEPTED: 1,
	REJECTED: 0,
	CONFIRMED: 4,
	WAITING: 3,
};
export const STAGE_ORDER = {
	APPLIED: 1,
	REVIEWED: 2,
	UNSUCCESSFUL: 1000,
	JUNK: 2000,
	SUCCESSFUL: 999,
};
export const STAGE_EMAIL = {
	[STAGE_ACTIONS.OFFER_CYCLE]: EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_NEXT_STAGE,
	[STAGE_ACTIONS.INTERVIEW]: EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_NEXT_STAGE,
	[STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD]: EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_ONBOARDING_STAGE,
	[STAGE_ORDER.UNSUCCESSFUL]: EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_UNSUCCESSFUL_STAGE,
	[STAGE_ORDER.SUCCESSFUL]: EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_SUCCESSFUL_STAGE,
	default: EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_NEXT_STAGE,
};
export const MEETING_LINK_TYPES = {
	ZOOM: 'Zoom',
	MICROSOFT_TEAMS: 'Microsoft Teams',
	GOOGLE_MEET: 'Google Meet',
	WEBEX: 'Webex',
	OTHER: 'Other',
};
export const BULK_ACTIONS = {
	INTERVIEW: 'Interview',
};
export const MEETING_LINK_SOURCE = {
	GENERATED: 'generated',
	MANUAL: 'manual',
};
export const CAUSED_BY = {
	APPLICANT: 'applicant',
	RECRUITER: 'recruiter',
	HIRING_MANAGER: 'hiring_manager',
};
export const ASSESSMENT_ACTIONS = {
	ACCEPT: 'accept',
	REJECT: 'reject',
	COMPLETE: 'complete',
	START: 'start',
	NEXT_QUESTION: 'next_question',
};
export const ACTION_STATUS = {
	PENDING: 'pending',
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	WAITING: 'waiting',
	UNKNOWN: 'Unknown',
};
export const PROFILE_SHARE_STATUS = {
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
};
export const SUBMISSION_STATUS = {
	PENDING: 'pending',
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	STARTED: 'started',
	COMPLETED: 'completed',
};

export const INVIEWS_LEVEL = {
	LOW: 'low',
	MID: 'mid',
	HIGH: 'high',
};

export const INVIEWS_INVITATION_STATUS = {
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	IN_PROGRESS: 'in_progress',
	SUBMITTED: 'submitted',
	INCOMPLETE: 'incomplete',
	WITHDRAWED: 'withdrawed',
	INVITED: 'invited',
};
