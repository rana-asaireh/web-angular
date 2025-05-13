export enum ALERT_TYPE {
	NOTIFICATION = 'notification',
	EMAIL = 'email',
}

export const DELAY_OPTIONS = [
	{ _id: '1', option: 'settings.days.one_day' },
	{ _id: '2', option: 'settings.days.two_days' },
	{ _id: '3', option: 'settings.days.three_days' },
	{ _id: '4', option: 'settings.days.four_days' },
	{ _id: '5', option: 'settings.days.five_days' },
	{ _id: '6', option: 'settings.days.six_days' },
	{ _id: '7', option: 'settings.days.seven_days' },
	{ _id: '8', option: 'settings.days.eight_days' },
	{ _id: '9', option: 'settings.days.nine_days' },
	{ _id: '10', option: 'settings.days.ten_days' },
	{ _id: '11', option: 'settings.days.eleven_days' },
	{ _id: '12', option: 'settings.days.twelve_days' },
	{ _id: '13', option: 'settings.days.thirteen_days' },
	{ _id: '14', option: 'settings.days.fourteen_days' },
	{ _id: '15', option: 'settings.days.fifteen_days' },
];

export const EMAIL_TIMING_OPTIONS = [
	{ _id: 'Before', option: 'settings.email_templates.before' },
	{ _id: 'After', option: 'settings.email_templates.after' },
];

export const REFERENCE_POINT_OPTIONS = [
	{ _id: 'joining_date_time', option: 'settings.email_templates.joining_date_time' },
];

export const IS_BANNER_MESSAGE_CLOSED = 'isBannerMessageClosed';
