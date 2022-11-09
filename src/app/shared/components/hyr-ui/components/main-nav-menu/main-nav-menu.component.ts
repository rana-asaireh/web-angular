import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router, Event, NavigationEnd } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { removeNonWord, sentenceCase } from '@shared/utilities/string';
import { DictionaryService } from 'src/app/modules/admin/dictionary/services/dictionary.service';
import { LeftNavItem } from '@shared/models/left-nav.model';
import { USER_TYPES } from '@shared/constants/users';
import { LeftNavService } from '@shared/components/left-nav/left-nav.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { stringToBoolean } from '@shared/utilities/helpers';
@Component({
	selector: 'hyr-main-nav-menu',
	templateUrl: './main-nav-menu.component.html',
	styleUrls: ['./main-nav-menu.component.scss'],
})
export class MainNavMenuComponent implements OnInit, AfterViewInit {
	@ViewChild('nav') ngbNav: any;
	leftNavSections: LeftNavItem[] = [];
	activeSection: LeftNavItem | null = null;
	isMenuCollapsed = true;
	isCollapsed = false;
	userType = '';
	showLeftSideBar = false;
	subNavMouseleaveTimer!: NodeJS.Timeout;
	documentObj = document;
	userTypes = USER_TYPES;
	isMenuToggleButtonShown = false;
	@ViewChild('sidebar') sidebar: ElementRef | undefined;
	constructor(
		private leftNavService: LeftNavService,
		public router: Router,
		private currentUserService: CurrentUserService,
		private dictionaryService: DictionaryService,
		private websiteSettingsService: WebsiteSettingsService,
		private ref: ChangeDetectorRef,
	) {}

	ngAfterViewInit(): void {
		this.isCollapsed = stringToBoolean(localStorage.getItem('navbarStatus') ?? 'true');
		this.isCollapsed
			? this.sidebar?.nativeElement?.classList.add('close')
			: this.sidebar?.nativeElement.classList.remove('close');
		this.ref.detectChanges();
	}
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

	handleMenuToggle(): void {
		if (window.innerWidth <= 576) {
			return this.openSlider();
		}

		this.sidebar?.nativeElement?.classList.toggle('close');
		if (this.sidebar?.nativeElement.classList.contains('close')) {
			this.isCollapsed = true;
		} else {
			this.isCollapsed = false;
		}
		localStorage.setItem('navbarStatus', this.isCollapsed.toString());
	}

	sibeBarOnMouseEnter(): void {
		this.isMenuToggleButtonShown = true;
	}
	sibeBarOnMouseOut(): void {
		this.isMenuToggleButtonShown = false;
	}

	onToggleClick(): void {
		// this.isCollapsed= ! this.isCollapsed
	}

	getLeftNavSections(
		dictionaryCategories: {
			link: string;
			title: string;
		}[],
	): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			this.leftNavSections = this.leftNavService.getLeftNavSections(dictionaryCategories, settings);
			const activeSection = this.getSelectedSection(this.leftNavSections, location.pathname);
			if (activeSection) {
				this.activeSection = activeSection;
				if (activeSection.children.length) {
					this.isMenuCollapsed = false;
				}
			}
		});
	}

	getSelectedSection(leftNav: any, currentRout: string): any {
		return leftNav.find((section: LeftNavItem) => {
			if (section.link && currentRout.includes(section?.link)) {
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
	openSlider(): void {
		const slider = document.getElementById('slider');
		slider?.classList.toggle('open');
	}
	closeSlider(): void {
		const slider = document.getElementById('slider');
		slider?.classList.toggle('open');
	}
}
