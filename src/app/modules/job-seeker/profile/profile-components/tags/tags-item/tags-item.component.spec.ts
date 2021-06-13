import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TagsItemComponent } from './tags-item.component';

describe('TagsItemComponent', () => {
	let component: TagsItemComponent;
	let fixture: ComponentFixture<TagsItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TagsItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TagsItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
