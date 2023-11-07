import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router, Event, NavigationEnd } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { removeNonWord, sentenceCase } from '@shared/utilities/string';
import { DictionaryService } from 'src/app/modules/admin/dictionary/services/dictionary.service';
import { MainNavItem } from '@shared/models/main-nav.model';
import { USER_TYPES } from '@shared/constants/users';
import { MainNavMenuService } from './main-nav-menu.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { BREAK_POINTS } from '@shared/constants/general';
@Component({
	selector: 'hyr-main-nav-menu',
	templateUrl: './main-nav-menu.component.html',
	styleUrls: ['./main-nav-menu.component.scss'],
})
export class MainNavMenuComponent implements OnInit, AfterViewInit {
	@ViewChild('nav') ngbNav: any;
	@ViewChild('sidebar') sidebar: ElementRef | undefined;
	mainNavSections: MainNavItem[] = [];
	activeSection: MainNavItem | null = null;
	isMenuCollapsed = true;
	isCollapsed = false;
	userType = '';
	showMainSideBar = false;
	userTypes = USER_TYPES;
	isMenuToggleButtonShown = false;
	sidebarCanExpand = false;
	constructor(
		public mainNavService: MainNavMenuService,
		public router: Router,
		private currentUserService: CurrentUserService,
		private dictionaryService: DictionaryService,
		private websiteSettingsService: WebsiteSettingsService,
		private ref: ChangeDetectorRef,
	) {}

	ngAfterViewInit(): void {
		this.isCollapsed = this.sidebarCanExpand ? JSON.parse(localStorage.getItem('navbarStatus') ?? 'true') : true;
		this.ref.detectChanges();
	}
	ngOnInit(): void {
		// get MainNavSections first so that the user is not blocked from navigation
		this.getMainNavSections([]);
		// check if loading dictionary categories is needed
		this.canShowCategories();

		this.router.events.subscribe((event: Event) => {
			if (event instanceof NavigationEnd) {
				// here we need to search for which parent to select
				const newActiveSection = this.getSelectedSection(this.mainNavSections, event.url);
				if (newActiveSection) {
					this.activeSection = newActiveSection;
				}
			}
		});
		this.mainNavService.reloadDictionaryCategoriesEvent.subscribe(() => {
			this.dictionaryService.getCategories().subscribe((categories: string[]) => {
				const parsedCategories = categories.map(category => {
					return { title: sentenceCase(removeNonWord(category, ' ')), link: category };
				});
				this.getMainNavSections(parsedCategories);
			});
		});

		// get user type
		this.mainNavService.displayMainNav$.subscribe((showLeftSideBar: boolean) => {
			this.showMainSideBar = showLeftSideBar;
		});
	}

	handleMenuToggle(): void {
		if (window.innerWidth <= BREAK_POINTS.lg) {
			document.body.style.overflowY = 'hidden';
			return this.toggleSlider();
		}
		if (this.sidebarCanExpand) {
			this.sidebar?.nativeElement?.classList.toggle('close');
			this.isCollapsed = !!this.sidebar?.nativeElement.classList.contains('close');
			localStorage.setItem('navbarStatus', this.isCollapsed.toString());
			this.mainNavService.triggerMainNavDisplay(this.isCollapsed.toString() === 'true');
		}
	}

	getMainNavSections(
		dictionaryCategories: {
			link: string;
			title: string;
		}[],
	): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			this.mainNavSections = this.mainNavService.getMainNavSections(dictionaryCategories, settings);
			const activeSection = this.getSelectedSection(this.mainNavSections, location.pathname);
			if (activeSection) {
				this.activeSection = activeSection;
				if (activeSection.children.length) {
					this.isMenuCollapsed = false;
				}
			}
		});
	}

	getSelectedSection(MainNav: any, currentRout: string): any {
		return MainNav.find((section: MainNavItem) => {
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
			return section.children.find((child: MainNavItem) => {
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
			this.isMenuCollapsed = false;
			const mainContent = document?.getElementById('main-content');
			if (mainContent && !this.isMenuCollapsed) {
				mainContent.style.paddingLeft = '0';
				mainContent.style.paddingRight = '0';
			} else if (mainContent && this.isMenuCollapsed) {
				mainContent.style.paddingLeft = '15px';
				mainContent.style.paddingRight = '15px';
			}
		} else {
			this.isMenuCollapsed = true;
		}

		this.activeSection = section;
	}

	logout(): void {
		this.currentUserService.logoutAndRedirect();
	}

	toggleSlider(close_btn = false): void {
		if (close_btn) {
			document.body.style.overflowY = 'scroll';
		}
		const slider = document.getElementById('slider');
		slider?.classList.toggle('open');
	}

	canShowCategories(): void {
		this.userType = this.currentUserService.getUserType();
		if (this.userType === this.userTypes.ADMIN) {
			this.dictionaryService.getCategories().subscribe((categories: string[]) => {
				const parsedCategories = categories.map(category => {
					return { title: sentenceCase(removeNonWord(category, ' ')), link: category };
				});
				this.getMainNavSections(parsedCategories);
			});
		}
	}
	canShowSecondaryMenuBar(): boolean {
		const checkIfCanShowSecondaryMenuBar = !!(
			!this.isMenuCollapsed &&
			this.activeSection &&
			this.activeSection.children &&
			this.activeSection.children.length &&
			!this.mainNavService.hideSlider
		);
		return checkIfCanShowSecondaryMenuBar;
	}
}
