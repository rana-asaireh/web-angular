import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
	selector: 'hyr-roles-submit',
	templateUrl: './roles-submit.component.html',
	styleUrls: ['./roles-submit.component.scss'],
})
export class RolesSubmitComponent implements OnInit {
	roleId = '';
	isViewMode = false;
	constructor(private route: ActivatedRoute, private router: Router) {}

	ngOnInit(): void {
		this.roleId = this.route.snapshot.params?.id;
		this.isViewMode = this.router.url.includes('view');
	}
}
