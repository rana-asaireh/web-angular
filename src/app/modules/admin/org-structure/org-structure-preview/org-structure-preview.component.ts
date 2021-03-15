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
	orgId = '';

	constructor(private unitsService: OrgStructureUnitsService, private route: ActivatedRoute) {}

	ngOnInit(): void {
		this.orgId = this.route.snapshot.params.id;
		this.unitsService.get(this.orgId, { limit: 1000 }, true).subscribe(result => {
			this.node.children = result;
		});
	}
}
