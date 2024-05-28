import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { MainNavChild, MainNavItem } from '@shared/models/main-nav.model';

@Component({
	selector: 'hyr-main-nav-menu-child',
	templateUrl: './main-nav-menu-child.component.html',
	styleUrls: ['./main-nav-menu-child.component.scss'],
})
export class MainNavMenuChildComponent implements OnInit {
	@Input() section: MainNavItem | MainNavChild | null = null;
	@Input() isSubChild = false;
	@Output() clicked = new EventEmitter();
	activeChild: MainNavItem | MainNavChild | null = null;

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
		this.activeChild = child;
		if (child.children && child.children.length) {
			$event.preventDefault();
			child.expanded = !child.expanded;
		}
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
