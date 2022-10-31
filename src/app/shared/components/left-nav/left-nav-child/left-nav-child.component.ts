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
	@Input() isSubChild = false;
	@Output() clicked = new EventEmitter();
	activeChild: LeftNavItem | LeftNavChild | null = null;

	constructor(private router: Router) {}

	ngOnInit(): void {}

	isWithChildren(child: LeftNavChild): boolean {
		return !!(child.children && child.children.length);
	}
	toggleChild($event: MouseEvent, child: LeftNavChild): void {
		$event.stopPropagation();
		this.activeChild = child;
		if (child.children && child.children.length) {
			$event.preventDefault();
			child.expanded = !child.expanded;
		}
	}

	isActiveChild(child: LeftNavChild): boolean {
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
