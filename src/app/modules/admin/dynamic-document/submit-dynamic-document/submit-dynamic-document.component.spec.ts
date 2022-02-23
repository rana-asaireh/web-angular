import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitDynamicDocumentComponent } from './submit-dynamic-document.component';

describe('SubmitDynamicDocumentComponent', () => {
	let component: SubmitDynamicDocumentComponent;
	let fixture: ComponentFixture<SubmitDynamicDocumentComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitDynamicDocumentComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitDynamicDocumentComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
