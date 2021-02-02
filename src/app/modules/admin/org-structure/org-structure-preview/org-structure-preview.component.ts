import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { OrgStructureUnitsService } from '../org-structure-units/services/org-structure-units.service';

@Component({
	selector: 'hyr-org-structure-preview',
	templateUrl: './org-structure-preview.component.html',
	styleUrls: ['./org-structure-preview.component.scss'],
})
export class OrgStructurePreviewComponent implements OnInit {
	node = {
		children: [],
	};

	constructor(private unitsService: OrgStructureUnitsService, private route: ActivatedRoute) {}

	ngOnInit(): void {
		const orgId = this.route.snapshot.params.id;
		this.unitsService.getTree(orgId, { limit: 100 }).subscribe(result => {
			this.node.children = result;
		});
	}
}
