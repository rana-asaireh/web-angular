import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublicJobListItemComponent } from './public-job-list-item.component';

describe('PublicJobListItemComponent', () => {
	let component: PublicJobListItemComponent;
	let fixture: ComponentFixture<PublicJobListItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PublicJobListItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PublicJobListItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
