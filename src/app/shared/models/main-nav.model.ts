export interface MainNavChild {
	title: string;
	link: string;
	children?: MainNavChild[];
	expanded?: boolean;
	active?: boolean;
	hasPermission?: boolean;
	isDictionaryCategory?: boolean;
	otherIncludedLinksInsideSection?: string[];
}

export interface MainNavItem {
	section: string;
	link?: string;
	id?: string;
	icon?: string;
	tablerIcon?: string;
	svg?: string;
	children: MainNavChild[];
	active?: boolean;
	userType?: string;
	hasPermission?: boolean;
	title?: string;
	otherIncludedLinksInsideSection?: string[];
	linksNotToInclude?: string[];
}
