import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { MainNavChild, MainNavItem } from '@shared/models/main-nav.model';

@Component({
	selector: 'hyr-main-side-nav-child',
	templateUrl: './main-side-nav-child.component.html',
	styleUrls: ['./main-side-nav-child.component.scss'],
})
export class MainSideNavChildComponent implements OnInit {
	@Input() section: MainNavItem | MainNavChild | null = null;
	@Input() isSubChild = false;
	@Output() clicked = new EventEmitter();
	activeChild: MainNavItem | MainNavChild | null = null;

	constructor(private router: Router) {}

	ngOnInit(): void {}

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
		return child.link === this.router.url /*  || this.thereIsActiveChild(child) */;
	}

	/* 	thereIsActiveChild(child: LeftNavChild | LeftNavItem) {
		if (this.isWithChildren(child as LeftNavChild)) {
			return child.children?.some(subChild => subChild.active);
		}
		return false;
	}
 */
}
