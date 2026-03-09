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
	SUCCESSFUL: 'Successful',
	UNSUCCESSFUL: 'Unsuccessful',
	JUNK: 'Junk',
};
export const INTERVIEW_TIME_TYPE = {
	FIXED: 'fixed',
	CALENDER: 'calender',
};
export const INTERVIEW_CHANNEL = { ONLINE: 'Online', FACE_TO_FACE: 'Face to Face', TELEPHONIC: 'Telephonic' };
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
	WEIGHTED_FORM: 'weighted_form',
	SHL: 'Shl',
	HR_AVATAR_INTEGRATION: 'hr_avatar_integration',
};

export const INTERVIEW_DURATIONS_CUSTOM = 'custom';
export const CHECKLIST_STATUS = {
	PENDING: 'pending',
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	CONFIRMED: 'confirmed',
};
export const CHECKLIST_STATUS_CODE = {
	UNDEFINED: -1,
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

export const EMAIL_ACTION = {
	MOVE_TO_NEXT_STAGE: 'move to next stage',
	REJECTED_CHECK_LIST_ITEM: 'rejected checklist item',
	SHARE_WITH_APPROVERS: 'share with approvers',
	MEDICAL_CHECKUP: 'medical checkup',
	SHARE_WITH_AGENCY: 'share with agency',
	CANDIDATE_INCHARGE_LEVEL_2: 'candidate incharge level 2',
	CHECKLIST_NEXT_INCHARGE: 'checklist next incharge',
};

export const USER_ACTION = {
	HIRING_MANAGER: 'hiring_manager',
	RECRUITER: 'Recruiter',
	CANDIDATE: 'Candidate',
	INCHARGE: 'Incharge',
	APPROVER: 'Approver',
	CREATOR: 'Creator',
	HOSPITAL: 'Hospital',
	AGENCY: 'Agency',
};

// the keys are defined based on what we select on custom email dropdown
export const CUSTOM_EMAIL_ACTION = {
	[`${EMAIL_ACTION.MOVE_TO_NEXT_STAGE} - ${USER_ACTION.CANDIDATE}`]: {
		action: EMAIL_ACTION.MOVE_TO_NEXT_STAGE,
		send_to: USER_ACTION.CANDIDATE,
		translations: { EN: 'Move to Next Stage - Candidate', AR: 'الانتقال إلى المرحلة التالية - المرشح' },
	},
	[`${EMAIL_ACTION.MOVE_TO_NEXT_STAGE} - ${USER_ACTION.INCHARGE}`]: {
		action: EMAIL_ACTION.MOVE_TO_NEXT_STAGE,
		send_to: USER_ACTION.INCHARGE,
		translations: { EN: 'Move to Next Stage - Incharge', AR: 'الانتقال إلى المرحلة التالية - الشخص المسؤول' },
	},
	[`${EMAIL_ACTION.MOVE_TO_NEXT_STAGE} - ${USER_ACTION.RECRUITER}`]: {
		action: EMAIL_ACTION.MOVE_TO_NEXT_STAGE,
		send_to: USER_ACTION.RECRUITER,
		translations: { EN: 'Move to Next Stage - Recruiter', AR: 'الانتقال إلى المرحلة التالية - مسؤول التوظيف' },
	},
	[`${EMAIL_ACTION.REJECTED_CHECK_LIST_ITEM} - ${USER_ACTION.CREATOR}`]: {
		action: EMAIL_ACTION.REJECTED_CHECK_LIST_ITEM,
		send_to: USER_ACTION.INCHARGE,
		translations: { EN: 'Rejected Item', AR: 'رفض العنصر' },
	},
	[`${EMAIL_ACTION.SHARE_WITH_APPROVERS} - ${USER_ACTION.APPROVER}`]: {
		action: EMAIL_ACTION.SHARE_WITH_APPROVERS,
		send_to: USER_ACTION.APPROVER,
		translations: { EN: 'Share with Approvers', AR: 'شارك مع المعتمدين' },
	},
	[`${EMAIL_ACTION.MEDICAL_CHECKUP} - ${USER_ACTION.HOSPITAL}`]: {
		action: EMAIL_ACTION.MEDICAL_CHECKUP,
		send_to: USER_ACTION.HOSPITAL,
		translations: { EN: 'Medical Checkup - Hospital', AR: 'الفحص الطبي - المستشفى' },
	},
	[`${EMAIL_ACTION.MEDICAL_CHECKUP} - ${USER_ACTION.CANDIDATE}`]: {
		action: EMAIL_ACTION.MEDICAL_CHECKUP,
		send_to: USER_ACTION.CANDIDATE,
		translations: { EN: 'Medical Checkup - Candidate', AR: 'الفحص الطبي - المرشح' },
	},
	[`${EMAIL_ACTION.SHARE_WITH_AGENCY} - ${USER_ACTION.AGENCY}`]: {
		action: EMAIL_ACTION.SHARE_WITH_AGENCY,
		send_to: USER_ACTION.AGENCY,
		translations: { EN: 'Share with Agency', AR: 'شارك مع الوكالة' },
	},
	[`${EMAIL_ACTION.CANDIDATE_INCHARGE_LEVEL_2} - ${USER_ACTION.CANDIDATE}`]: {
		action: EMAIL_ACTION.CANDIDATE_INCHARGE_LEVEL_2,
		send_to: USER_ACTION.CANDIDATE,
		translations: { EN: 'Candidate Incharge Level 2', AR: 'المرشح في المستوى الثاني' },
		level: 2,
	},
	[`${EMAIL_ACTION.CHECKLIST_NEXT_INCHARGE} - ${USER_ACTION.INCHARGE}`]: {
		action: EMAIL_ACTION.CHECKLIST_NEXT_INCHARGE,
		send_to: USER_ACTION.INCHARGE,
		translations: { EN: 'Move to Next Incharge', AR: 'الانتقال الى المسؤول التالي' },
	},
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
	JOB_INVITE_CANDIDATES: 'inviteCandidatesToJob',
	INVITE_ELIGIBLE_CANDIDATES: 'inviteEligibleCandidates',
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

export const CAUSED_BY_FOR_COURSES = {
	APPLICANT: 'applicant',
	RECRUITER: 'recruiter',
};
export const ASSESSMENT_ACTIONS = {
	ACCEPT: 'accept',
	REJECT: 'reject',
	COMPLETE: 'complete',
	START: 'start',
	NEXT_QUESTION: 'next_question',
};

export const RESCHEDULE_INTERVIEW_ACTIONS = {
	ACCEPT: 'accept',
	REJECT: 'reject',
};

export const RESCHEDULE_INTERVIEW_STATUS = {
	PENDING: 2,
	CANCELLED: 7,
	ACCEPT: 1,
	REJECT: 0,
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
	INCOMPLETE: 'incomplete',
};

export const CC_STAKEHOLDERS_DROPDOWN_KEY = 'cc_stakeholders_dropdown';
export const CC_STAKEHOLDERS_KEY = 'cc_stakeholders';
export const BCC_STAKEHOLDERS_DROPDOWN_KEY = 'bcc_stakeholders_dropdown';
export const BCC_STAKEHOLDERS_KEY = 'bcc_stakeholders';

export const CHECKLIST_INCHARGE_STATUS = {
	WAITING: 'WAITING', // Not his role yet
	PENDING: 'PENDING', // is the current role
	COMPLETED: 'COMPLETED', // Has filled his role
};
export const SHARED_APPLICANTS_STATUS = {
	PENDING: 'pending',
	COMPLETED: 'completed',
};
