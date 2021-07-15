import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuggestedJobItemComponent } from './suggested-job-item.component';

describe('SuggestedJobItemComponent', () => {
	let component: SuggestedJobItemComponent;
	let fixture: ComponentFixture<SuggestedJobItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SuggestedJobItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SuggestedJobItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
