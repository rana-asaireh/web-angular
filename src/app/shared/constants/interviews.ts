import { INTERVIEW_CHANNEL } from './stages';

export const INTERVIEWER_SUGGESTED_DATES_REQUEST_STATUS = {
	REQUESTED: 2,
	COMPLETED: 3,
};

export const INTERVIEW_APPLICATION_STATUS = {
	PENDING: 'pending',
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	COMPLETED: 'completed',
	NOT_SCHEDULED: 'not_scheduled',
};

export const INTERVIEW_GROUP_TYPE = {
	SPECIAL_GROUP: 'special_group',
	ADMIN_GROUP: 'admin_group',
};

export const INTERVIEW_CHANNEL_OPTIONS = [
	{ value: INTERVIEW_CHANNEL.ONLINE, label: 'talent_acquisition.interview_channel.online_interview' },
	{
		value: INTERVIEW_CHANNEL.FACE_TO_FACE,
		label: 'talent_acquisition.interview_channel.face_to_face_interview',
	},
	{ value: INTERVIEW_CHANNEL.TELEPHONIC, label: 'talent_acquisition.interview_channel.telephonic' },
];

export const INTERVIEW_TRANSLATION_KEYS = {
	[INTERVIEW_CHANNEL.FACE_TO_FACE]: 'talent_acquisition.interview_channel.face_to_face_interview',
	[INTERVIEW_CHANNEL.ONLINE]: 'talent_acquisition.interview_channel.online_interview',
	[INTERVIEW_CHANNEL.TELEPHONIC]: 'talent_acquisition.interview_channel.telephonic',
};

export const INTERVIEW_TYPE_ICONS = {
	[INTERVIEW_CHANNEL.FACE_TO_FACE]: 'ri-map-pin-fill',
	[INTERVIEW_CHANNEL.ONLINE]: 'ri-mac-fill',
	[INTERVIEW_CHANNEL.TELEPHONIC]: 'ri-phone-fill',
};
