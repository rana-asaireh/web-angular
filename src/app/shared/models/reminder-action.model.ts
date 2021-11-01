export interface ReminderActionModel {
    _id: string;
    action: string;
    description: string;
    when: string;
    incharge: string;
    createdAt: Date;
    updatedAt: Date;
}
