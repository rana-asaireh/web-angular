export interface LeftNavChild {
	title: string;
	link: string;
	children?: LeftNavChild[];
	expanded?: boolean;
	active?: boolean;
	hasPermission?: boolean;
	isDictionaryCategory?: boolean;
}

export interface LeftNavItem {
	section: string;
	link?: string;
	id?: string;
	icon?: string;
	svg?: string;
	children: LeftNavChild[];
	active?: boolean;
	userType?: string;
	hasPermission?: boolean;
	title?: string;
	otherIncludedLinksInsideSection?: string[];
	linksNotToInclude?: string[];
}
