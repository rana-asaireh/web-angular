import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, Event, NavigationEnd } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { removeNonWord, sentenceCase } from '@shared/utilities/string';
import { DictionaryService } from 'src/app/modules/admin/dictionary/services/dictionary.service';
import { LeftNavItem } from '@shared/models/left-nav.model';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { LeftNavService } from './left-nav.service';
import { USER_TYPES } from '@shared/constants/users';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
@Component({
	selector: 'hyr-left-nav',
	templateUrl: './left-nav.component.html',
	styleUrls: ['./left-nav.component.scss'],
})
export class LeftNavComponent implements OnInit {
	@ViewChild('nav') ngbNav: any;
	leftNavSections: LeftNavItem[] = [];
	activeSection: LeftNavItem | null = null;
	isMenuCollapsed = true;
	userType = '';
	showLeftSideBar = false;
	subNavMouseleaveTimer!: NodeJS.Timeout;
	documentObj = document;
	userTypes = USER_TYPES;
	websiteSettings!: WebsiteSettings;

	constructor(
		private leftNavService: LeftNavService,
		public router: Router,
		private currentUserService: CurrentUserService,
		private dictionaryService: DictionaryService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		// get leftNavSections first so that the user is not blocked from navigation
		this.getLeftNavSections([]);
		// check if loading dictionary categories is needed
		if (this.currentUserService.getUserType() === 'Admin') {
			this.dictionaryService.getCategories().subscribe(categories => {
				const parsedCategories = categories.map(category => {
					return { title: sentenceCase(removeNonWord(category, ' ')), link: category };
				});
				this.getLeftNavSections(parsedCategories);
			});
		}
		this.router.events.subscribe((event: Event) => {
			if (event instanceof NavigationEnd) {
				// here we need to search for which parent to select
				const newActiveSection = this.getSelectedSection(this.leftNavSections, event.url);
				if (newActiveSection) {
					this.activeSection = newActiveSection;
				}
				setTimeout(() => {
					// collapse after navigation
					this.isMenuCollapsed = true;
				});
			}
		});
		this.leftNavService.reloadDictionaryCategoriesEvent.subscribe(() => {
			this.dictionaryService.getCategories().subscribe(categories => {
				const parsedCategories = categories.map(category => {
					return { title: sentenceCase(removeNonWord(category, ' ')), link: category };
				});
				this.getLeftNavSections(parsedCategories);
			});
		});

		// get user type
		this.userType = this.currentUserService.getUserType();
		this.leftNavService.displayLeftNav$.subscribe((showLeftSideBar: boolean) => {
			this.showLeftSideBar = showLeftSideBar;
		});
	}

	getLeftNavSections(
		dictionaryCategories: {
			link: string;
			title: string;
		}[],
	): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.websiteSettings = settings;
			this.leftNavSections = this.leftNavService.getLeftNavSections(dictionaryCategories, settings);
			const activeSection = this.getSelectedSection(this.leftNavSections, location.pathname);
			if (activeSection) {
				this.activeSection = activeSection;
			}
		});
	}

	getSelectedSection(leftNav: any, currentRout: string): any {
		return leftNav.find((section: LeftNavItem) => {
			if (
				(section.link && currentRout.includes(section?.link) && currentRout.includes(section?.section)) ||
				(section.otherIncludedLinksInsideSection?.some(otherSection => currentRout.includes(otherSection)) &&
					!section.linksNotToInclude?.some(otherSection => currentRout.includes(otherSection)))
			) {
				return true;
			} else if (section.children && section.children.length) {
				return !!this.getSelectedChild(section, currentRout);
			}
			return false;
		});
	}

	getSelectedChild(section: any, currentRout: string): any {
		if (section.children && section.children.length) {
			return section.children.find((child: LeftNavItem) => {
				if (child.link && currentRout.includes(child.link)) {
					return true;
				} else if (child.children && child.children.length) {
					return this.getSelectedChild(child, currentRout);
				}
			});
		}
	}

	activateSection(section: any): void {
		if (section.children.length) {
			this.isMenuCollapsed = !this.isMenuCollapsed;
			if (!this.isMenuCollapsed) {
				clearTimeout(this.subNavMouseleaveTimer);
			}
		} else {
			this.isMenuCollapsed = true;
		}

		this.activeSection = section;
	}

	logout(): void {
		this.currentUserService.logoutAndRedirect();
	}

	subNavMouseleave(): void {
		this.subNavMouseleaveTimer = setTimeout(() => {
			this.isMenuCollapsed = true;
		}, 1000);
	}

	subNavMouseEnter(): void {
		clearTimeout(this.subNavMouseleaveTimer);
	}

	isSomeChildrenHavePermission({ section }: { section: LeftNavItem }) {
		return section?.children?.length > 0 ? section.children.some(childItem => childItem.hasPermission) : true;
	}
}
