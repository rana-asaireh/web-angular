import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { LeftNavChild, LeftNavItem } from '@shared/models/left-nav.model';

@Component({
	selector: 'hyr-left-nav-child',
	templateUrl: './left-nav-child.component.html',
	styleUrls: ['./left-nav-child.component.scss'],
})
export class LeftNavChildComponent implements OnInit {
	@Input() section: LeftNavItem | LeftNavChild | null = null;
	@Output() clicked = new EventEmitter();
	constructor(private router: Router) {}

	ngOnInit(): void {
		if (this.section?.children?.length) {
			this.hasActiveChild();
		}
	}

	isWithChildren(child: LeftNavChild): boolean {
		return !!(child.children && child.children.length);
	}
	toggleChild($event: MouseEvent, child: LeftNavChild): void {
		$event.stopPropagation();
		if (child.children && child.children.length) {
			$event.preventDefault();
			child.expanded = !child.expanded;
		}
	}

	isActiveChild(child: LeftNavChild): boolean {
		return child.link === this.router.url /*  || this.thereIsActiveChild(child) */;
	}

	hasActiveChild(): void {
		const activeChild = (this.section?.children || []).find(child => {
			return location.pathname.includes(child.link);
		});
		if (activeChild) {
			activeChild.expanded = true;
		}
	}

	/* 	thereIsActiveChild(child: LeftNavChild | LeftNavItem) {
		if (this.isWithChildren(child as LeftNavChild)) {
			return child.children?.some(subChild => subChild.active);
		}
		return false;
	}
 */
}
