/**
 * Task priority levels (as returned by API)
 * 0 = Low, 1 = Medium, 2 = High
 */
export type TaskPriority = 0 | 1 | 2;

/**
 * Task status (as returned by API)
 * 0 = Not Started, 1 = In Progress, 2 = Completed
 */
export type TaskStatus = 0 | 1 | 2;

/**
 * Task category (as returned by API)
 * Numeric values representing different categories
 */
export type TaskCategory = number;

/**
 * Task color (as returned by API)
 * Numeric values representing different colors
 */
export type TaskColor = number;

export type Tasks = {
  id: string;
  name: string;
  description: string;
  priority: TaskPriority;
  due_date: string;
  assigned_to: string;
  status: TaskStatus;
  notes: string;
  category: TaskCategory;
  duration: number;
  completed_date: string;
  color: TaskColor;
};

export type CountryOrder = {
  country: string;
  orders: number;
  revenue: string;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  product_name: string;
  order_date: string;
};

export type ChannelUser = {
  user_id: number;
  first_name: string;
  last_name: string;
  age: number;
  email: string;
  country: string;
  postal_code: string;
  favorite_color: string;
  gender?: string;
  birthdate?: string;
};

export type Posts = {
  title: string;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  image_url: string;
  author: string;
  category: string;
  date: string;
  location: string;
  content: string;
  time: string | number;
};

export type Projects = {
  project_name: string;
  project_manager: string;
  client_name: string;
  project_type: string;
  project_location: string;
  priority: string;
  status: string;
  team_size: number;
  project_duration: number;
  end_date: string;
};

export type Notifications = {
  notification_id: string;
  notification_type: 'voice' | 'email' | string;
  notification_category: string;
  notification_image: string;
  notification_date: string;
  notification_message: string;
  color?: string;
};

export type ActivityTimeline = {
  device_type: 'desktop' | 'tablet' | 'mobile' | string;
  post_content: string;
  timestamp: string;
};
