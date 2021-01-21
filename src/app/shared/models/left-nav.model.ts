export interface LeftNavChild {
	title: string;
	link: string;
	children?: LeftNavChild[];
	expanded?: boolean;
}

export interface LeftNavItem {
	section: string;
	link: string;
	icon?: string;
	svg?: string;
	children: LeftNavChild[];
}
