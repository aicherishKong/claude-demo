def bubble_sort(arr):
    """
    冒泡排序算法实现
    :param arr: 待排序的列表
    :return: 排序后的列表
    """
    n = len(arr)
    if n <= 1:
        return arr
    
    # 创建副本，避免修改原列表
    sorted_arr = arr.copy()
    
    for i in range(n):
        # 标记本轮是否发生交换
        swapped = False
        
        # 每轮比较都会将最大的元素"冒泡"到末尾
        for j in range(0, n - i - 1):
            if sorted_arr[j] > sorted_arr[j + 1]:
                # 交换相邻元素
                sorted_arr[j], sorted_arr[j + 1] = sorted_arr[j + 1], sorted_arr[j]
                swapped = True
        
        # 如果本轮没有发生交换，说明已经有序
        if not swapped:
            break
    
    return sorted_arr


def bubble_sort_optimized(arr):
    """
    优化的冒泡排序算法实现
    通过记录最后交换的位置来减少不必要的比较
    :param arr: 待排序的列表
    :return: 排序后的列表
    """
    n = len(arr)
    if n <= 1:
        return arr
    
    sorted_arr = arr.copy()
    last_swap_index = n - 1
    
    while last_swap_index > 0:
        current_last_swap = 0
        
        for j in range(0, last_swap_index):
            if sorted_arr[j] > sorted_arr[j + 1]:
                sorted_arr[j], sorted_arr[j + 1] = sorted_arr[j + 1], sorted_arr[j]
                current_last_swap = j
        
        last_swap_index = current_last_swap
    
    return sorted_arr


if __name__ == "__main__":
    # 测试数据
    test_cases = [
        [64, 34, 25, 12, 22, 11, 90],
        [5, 2, 8, 1, 9],
        [1, 2, 3, 4, 5],
        [5, 4, 3, 2, 1],
        [3],
        []
    ]
    
    print("=== 冒泡排序测试 ===")
    
    for i, test_case in enumerate(test_cases):
        print(f"\n测试用例 {i + 1}: {test_case}")
        
        # 使用标准冒泡排序
        result1 = bubble_sort(test_case)
        print(f"标准冒泡排序结果: {result1}")
        
        # 使用优化的冒泡排序
        result2 = bubble_sort_optimized(test_case)
        print(f"优化冒泡排序结果: {result2}")
        
        # 验证结果
        expected = sorted(test_case)
        print(f"预期结果: {expected}")
        print(f"标准算法正确: {result1 == expected}")
        print(f"优化算法正确: {result2 == expected}")