import { Component, OnInit } from '@angular/core';
import { LeftNavChild, LeftNavItem } from '../../models/left-nav.model';
import { LeftNavService } from './left-nav.service';

@Component({
	selector: 'hyr-left-nav',
	templateUrl: './left-nav.component.html',
	styleUrls: ['./left-nav.component.scss'],
})
export class LeftNavComponent implements OnInit {
	leftNavSections: LeftNavItem[] = [];
	currentUrl = '';
	isMenuCollapsed = true;

	constructor(private leftNavService: LeftNavService) {}

	ngOnInit(): void {
		this.leftNavSections = this.leftNavService.getLeftNavSections();
		this.currentUrl = location.pathname;
	}
}
