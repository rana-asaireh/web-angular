import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgStructureLevelsComponent } from './org-structure-levels.component';

describe('OrgStructureLevelsComponent', () => {
	let component: OrgStructureLevelsComponent;
	let fixture: ComponentFixture<OrgStructureLevelsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgStructureLevelsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgStructureLevelsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
