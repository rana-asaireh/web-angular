import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequisitionSubmitComponent } from './requisition-submit.component';

describe('RequisitionSubmitComponent', () => {
	let component: RequisitionSubmitComponent;
	let fixture: ComponentFixture<RequisitionSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RequisitionSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RequisitionSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
