export interface LeftNavChild {
	title: string;
	link: string;
}

export interface LeftNavItem {
	section: string;
	link: string;
	icon?: string;
	svg?: string;
	children: LeftNavChild[];
}
