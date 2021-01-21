import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { LeftNavChild, LeftNavItem } from 'src/app/shared/models/left-nav.model';

@Component({
	selector: 'hyr-left-nav-child',
	templateUrl: './left-nav-child.component.html',
	styleUrls: ['./left-nav-child.component.scss'],
})
export class LeftNavChildComponent implements OnInit {
	@Input() section: LeftNavItem | LeftNavChild | null = null;
	@Output() clicked = new EventEmitter();
	constructor() {}

	ngOnInit(): void {}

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
}
