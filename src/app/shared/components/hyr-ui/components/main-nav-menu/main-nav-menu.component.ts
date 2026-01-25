import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, Event, NavigationEnd } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { MainNavItem } from '@shared/models/main-nav.model';
import { USER_TYPES } from '@shared/constants/users';
import { MainNavMenuService } from './main-nav-menu.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { BREAK_POINTS } from '@shared/constants/general';

import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { getCurrentLanguage } from '@shared/utilities/helpers';
import { NEW_VERSION_ROUTES_MAPPER } from '@new-version-app/constants/routes.constants';
@Component({
	selector: 'hyr-main-nav-menu',
	templateUrl: './main-nav-menu.component.html',
	styleUrls: ['./main-nav-menu.component.scss'],
})
export class MainNavMenuComponent implements OnInit, AfterViewInit, OnDestroy {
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
	websiteSettings!: WebsiteSettings;
	NEW_VERSION_ROUTES_MAPPER = NEW_VERSION_ROUTES_MAPPER;

	constructor(
		public mainNavService: MainNavMenuService,
		public router: Router,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private ref: ChangeDetectorRef,
	) {}

	ngAfterViewInit(): void {
		this.isCollapsed = this.sidebarCanExpand ? JSON.parse(localStorage.getItem('navbarStatus') ?? 'true') : true;
		this.ref.detectChanges();
	}
	ngOnInit(): void {
		this.userType = this.currentUserService.getUserType();
		this.getMainNavSections();
		this.router.events.subscribe((event: Event) => {
			if (event instanceof NavigationEnd) {
				// here we need to search for which parent to select
				const newActiveSection = this.getSelectedSection(this.mainNavSections, event.url);
				this.isMenuCollapsed = !newActiveSection;
				if (newActiveSection) {
					this.activeSection = newActiveSection;
				}
			}
		});
		this.mainNavService.displayMainNav$.subscribe((showLeftSideBar: boolean) => {
			this.showMainSideBar = showLeftSideBar;
		});
		this.mainNavService.isMainMenuAvailable = true;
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

	getMainNavSections(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.mainNavSections = this.mainNavService.getMainNavSections(this.websiteSettings);
		this.ref.detectChanges();
		const activeSection = this.getSelectedSection(this.mainNavSections, location.pathname);
		if (activeSection) {
			this.activeSection = activeSection;
			if (activeSection.children.length) {
				this.isMenuCollapsed = false;
			}
		}
	}

	getSelectedSection(MainNav: any, currentRout: string): any {
		return MainNav.find((section: MainNavItem) => {
			if (
				(section.link && currentRout.includes(section?.link) && currentRout.includes(section?.section)) ||
				(section.otherIncludedLinksInsideSection?.some(otherSection => currentRout.includes(otherSection)) &&
					!section.linksNotToInclude?.some(otherSection => currentRout.includes(otherSection)))
			) {
				this.toggleSlider(true);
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
					this.toggleSlider(true);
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

	toggleSlider(close_btn = false): void {
		const slider = document.getElementById('slider');
		if (close_btn) {
			document.body.style.overflowY = 'auto';
			slider?.classList.remove('open');
		} else {
			slider?.classList.add('open');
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

	isSomeChildrenHavePermission({ section }: { section: MainNavItem }) {
		return section?.children?.length > 0 ? section.children.some(childItem => childItem.hasPermission) : true;
	}

	toggleChild(link?: string): void {
		const lang = getCurrentLanguage();
		window.location.href = `/${lang}${link}`;
	}

	ngOnDestroy(): void {
		this.mainNavService.isMainMenuAvailable = false;
	}
}
