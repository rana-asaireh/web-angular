import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { MainNavChild, MainNavItem } from '@shared/models/main-nav.model';
import { NEW_VERSION_ROUTES_MAPPER } from '@new-version-app/constants/routes.constants';
import { getCurrentLanguage } from '@shared/utilities/helpers';

@Component({
	selector: 'hyr-main-nav-menu-child',
	templateUrl: './main-nav-menu-child.component.html',
	styleUrls: ['./main-nav-menu-child.component.scss'],
})
export class MainNavMenuChildComponent implements OnInit {
	@Input() section: MainNavItem | MainNavChild | null = null;
	@Input() isSubChild = false;
	@Input() levelNumber = 1;
	@Output() clicked = new EventEmitter();
	activeChild: MainNavItem | MainNavChild | null = null;
	itemClassesDependingOnLevelNumber = {
		1: 'pl-3',
		2: 'pl-4',
		3: 'pl-5',
	};
	activeItemClassesDependingOnLevelNumber = {
		1: 'bg-primary text-white',
		2: 'bg-primary-60 text-white',
		3: 'bg-primary-30 text-primary',
	};

	NEW_VERSION_ROUTES_MAPPER = NEW_VERSION_ROUTES_MAPPER;

	constructor(private router: Router) {}

	ngOnInit(): void {
		if (this.section?.children?.length) {
			this.hasActiveChild();
		}
	}
	isWithChildren(child: MainNavChild): boolean {
		return !!(child.children && child.children.length);
	}
	toggleChild($event: MouseEvent, child: MainNavChild): void {
		$event.stopPropagation();
		if (child.children && child.children.length) {
			$event.preventDefault();
			child.expanded = !child.expanded;
			return;
		}
		const link = child.link || '';
		const newVersionRoute = NEW_VERSION_ROUTES_MAPPER?.[link] || null;
		if (newVersionRoute) {
			const lang = getCurrentLanguage();
			window.location.href = `/${lang}${newVersionRoute}`;
			return;
		}
		this.activeChild = child;
	}

	isActiveChild(child: MainNavChild): boolean {
		return (
			this.router.url.includes(child.link) || !!child.otherIncludedLinksInsideSection?.includes(this.router.url)
		);
	}

	hasActiveChild(): void {
		const activeChild = (this.section?.children || []).find(child => {
			return location.pathname.includes(child.link);
		});
		if (activeChild) {
			activeChild.expanded = true;
		}
	}
}
