import { Notification, INotification, NotificationType } from '../models/index';

export class NotificationService {
  static async createForStudent(
    studentId: string,
    title: string,
    message: string,
    type: NotificationType,
    link?: string
  ): Promise<INotification> {
    return Notification.create({
      studentId,
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date().toISOString(),
      link,
    });
  }

  static async getStudentNotifications(studentId: string): Promise<INotification[]> {
    const personal = await Notification.find({ studentId });
    const broadcast = await Notification.find({ studentId: 'ALL' });
    const combined = [...personal, ...broadcast];
    combined.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
    return combined;
  }

  static async markAsRead(notifId: string): Promise<INotification | null> {
    return Notification.findByIdAndUpdate(notifId, { isRead: true });
  }

  static async markAllAsRead(studentId: string): Promise<void> {
    const personal = await Notification.find({ studentId, isRead: false });
    for (const n of personal) {
      await Notification.findByIdAndUpdate(n._id, { isRead: true });
    }
  }
}
