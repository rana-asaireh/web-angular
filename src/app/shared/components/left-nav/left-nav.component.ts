import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, Event, NavigationEnd } from '@angular/router';
import { LeftNavItem } from '../../models/left-nav.model';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { LeftNavService } from './left-nav.service';
@Component({
	selector: 'hyr-left-nav',
	templateUrl: './left-nav.component.html',
	styleUrls: ['./left-nav.component.scss'],
})
export class LeftNavComponent implements OnInit {
	leftNavSections: LeftNavItem[] = [];
	activeSection: LeftNavItem | null = null;
	isMenuCollapsed = false;
	userType = '';
	@ViewChild('nav') ngbNav: any;

	constructor(
		private leftNavService: LeftNavService,
		public router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.leftNavSections = this.leftNavService.getLeftNavSections();
		const activeSection = this.getSelectedSection(this.leftNavSections, location.pathname);
		if (activeSection) {
			this.activeSection = activeSection;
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
					this.isMenuCollapsed = false;
				});
			}
		});

		// get user type
		this.userType = this.currentUserService.getUserType();
	}

	getSelectedSection(leftNav: any, currentRout: string): any {
		return leftNav.find((section: LeftNavItem) => {
			if (section.link === currentRout) {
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
				if (child.link === currentRout) {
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
		} else {
			this.isMenuCollapsed = false;
		}

		this.activeSection = section;
	}

	logout(): void {
		this.currentUserService.logoutAndRedirect();
	}
}
