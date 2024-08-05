import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkInterviewComponent } from './bulk-interview.component';

describe('BulkInterviewComponent', () => {
	let component: BulkInterviewComponent;
	let fixture: ComponentFixture<BulkInterviewComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BulkInterviewComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(BulkInterviewComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
