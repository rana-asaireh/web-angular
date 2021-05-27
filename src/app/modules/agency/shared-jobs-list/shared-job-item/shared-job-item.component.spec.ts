import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedJobItemComponent } from './shared-job-item.component';

describe('SharedJobItemComponent', () => {
	let component: SharedJobItemComponent;
	let fixture: ComponentFixture<SharedJobItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedJobItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedJobItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
