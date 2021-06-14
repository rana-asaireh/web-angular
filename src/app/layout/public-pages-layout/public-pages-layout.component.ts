import { Component, OnInit } from '@angular/core';
import { Event, NavigationEnd, Router } from '@angular/router';

@Component({
	selector: 'hyr-public-pages-layout',
	templateUrl: './public-pages-layout.component.html',
	styleUrls: ['./public-pages-layout.component.scss'],
})
export class PublicPagesLayoutComponent implements OnInit {
	isHomePage = false;

	constructor(private router: Router) {}

	ngOnInit(): void {
		this.isHomePage = this.router.url.includes('home');
		this.router.events.subscribe((event: Event) => {
			if (event instanceof NavigationEnd) {
				this.isHomePage = this.router.url.includes('home');
			}
		});
	}
}
