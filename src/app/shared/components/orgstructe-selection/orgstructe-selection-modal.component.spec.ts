import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgstructeSelectionModalComponent } from './orgstructe-selection-modal.component';

describe('OrgstructeSelectionModalComponent', () => {
	let component: OrgstructeSelectionModalComponent;
	let fixture: ComponentFixture<OrgstructeSelectionModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgstructeSelectionModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgstructeSelectionModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
